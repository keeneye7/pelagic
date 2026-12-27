#!/usr/bin/env python3
"""Temporal QA of a local recording. Uses ffprobe/ffmpeg, no Python packages."""
import argparse
import csv
import json
import math
from fractions import Fraction
from pathlib import Path
import shutil
import subprocess as sp
import sys


def roi_value(text):
    try:
        x, y, w, h = map(float, text.split(','))
        if min(x, y) < 0 or min(w, h) <= 0 or max(x+w, y+h) > 1:
            raise ValueError
        if not all(map(math.isfinite, (x, y, w, h))):
            raise ValueError
        return x, y, w, h
    except ValueError:
        raise argparse.ArgumentTypeError('ROI uses four fractions x,y,w,h within [0,1]')


def probe(src):
    output = sp.check_output(['ffprobe', '-v', 'error', '-select_streams', 'v:0',
        '-show_entries', 'stream=width,height,avg_frame_rate,r_frame_rate,duration,nb_frames',
        '-of', 'json', src])
    meta = json.loads(output)['streams'][0]
    fps = float(Fraction(meta.get('avg_frame_rate', '0/1')))
    if not 0 < fps <= 1000:
        raise ValueError('Cannot read frame rate')
    return meta, fps


def scan(src, roi, threshold, fps, start_frame, end_frame):
    x, y, w, h = roi
    size = 128 * 72
    trim = f'trim=start_frame={start_frame}' + (f':end_frame={end_frame}' if end_frame else '')
    filters = trim + f',crop=iw*{w}:ih*{h}:iw*{x}:ih*{y},scale=128:72:flags=area,format=gray'
    proc = sp.Popen(['ffmpeg', '-nostdin', '-v', 'error', '-i', src, '-map', '0:v:0',
        '-an', '-vf', filters, '-fps_mode', 'passthrough', '-f', 'rawvideo', '-'],
        stdout=sp.PIPE)
    rows, last, runs = [], None, []
    start = None
    try:
        while True:
            cur = proc.stdout.read(size)
            if not cur:
                break
            if len(cur) != size:
                raise ValueError('Truncated frame data')
            frame = start_frame + len(rows)
            delta = sum(abs(a-b) for a, b in zip(cur, last))/size if last else None
            if delta is not None and delta <= threshold:
                if start is None:
                    start = frame - 1
            elif start is not None:
                runs.append((start, frame - 1))
                start = None
            # Values use the 0..255 grayscale plane after area downsampling.
            rows.append((frame, round(frame/fps, 5), round(sum(cur)/size, 3),
                         round(delta, 5) if delta is not None else None,
                         round(sum(cur.count(c) for c in range(6))/size, 4),
                         round(sum(cur.count(c) for c in range(250, 256))/size, 4)))
            last = cur
    finally:
        proc.stdout.close()
        if proc.wait():
            raise RuntimeError('FFmpeg could not finish decoding this file')
    if start is not None:
        runs.append((start, start_frame+len(rows)-1))
    if end_frame and end_frame > start_frame+len(rows):
        raise ValueError('Requested range extends beyond the available frames')
    if len(rows) < 2:
        raise ValueError('At least two frames required')
    return rows, sorted(runs, key=lambda r:r[0]-r[1])


def sheet(src, dest, offset, n, focus=False):
    # Explicit frame numbers include the true last image even for short shots.
    indices = sorted(set(offset+round(i*(n-1)/11) for i in range(12)))
    if focus:
        indices = list(range(offset,offset+n))
    picks = '+'.join(f'eq(n\\,{i})' for i in indices)
    cols = 3 if focus else 4
    w, h = (576,324) if focus else (384,216)
    layout = math.ceil(len(indices)/cols)
    filters = (f'select={picks},scale={w}:{h}:force_original_aspect_ratio=decrease,'
               f'pad={w}:{h}:(ow-iw)/2:(oh-ih)/2,setsar=1,'
               f'tile={cols}x{layout}:nb_frames={len(indices)}:padding=3:margin=3')
    sp.run(['ffmpeg', '-nostdin', '-v', 'error', '-n', '-i', src, '-map', '0:v:0',
            '-an', '-vf', filters, '-frames:v', '1', '-q:v', '2', dest], check=True)
    return indices


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('video', type=Path, help='Local video of your own rendering')
    p.add_argument('--out', required=True, type=Path, help='New output directory')
    p.add_argument('--roi', default=(0, 0, 1, 1), type=roi_value, help='x,y,w,h as fractions from top left')
    p.add_argument('--threshold', type=float, default=.18, help='Near-still mean absolute luma difference (0..255)')
    p.add_argument('--start-frame', type=int, default=0, help='First frame (0 based, inclusive)')
    p.add_argument('--end-frame', type=int, help='Stop before this frame (exclusive)')
    p.add_argument('--focus', help='Inspect up to nine consecutive frames around a frame number, or auto for largest change')
    p.add_argument('--no-sheet', action='store_true')
    args = p.parse_args()
    if not args.video.is_file() or not 0 <= args.threshold <= 255:
        p.error('Local file and threshold in [0,255] required')
    if not (shutil.which('ffmpeg') and shutil.which('ffprobe')):
        p.error('Install ffmpeg and ffprobe first')
    if args.start_frame < 0 or (args.end_frame is not None and args.end_frame <= args.start_frame+1):
        p.error('Frame range must contain at least two frames')
    if args.focus and (args.no_sheet or not (args.focus == 'auto' or args.focus.isdigit())):
        p.error('--focus requires sheets and either an unsigned frame number or auto')
    src = args.video.resolve()
    dest = args.out.resolve()
    if dest.exists():
        p.error('Use a new output directory to protect earlier results')
    meta, fps = probe(src)
    first = args.start_frame
    rows, runs = scan(src, args.roi, args.threshold, fps, first, args.end_frame)
    if args.focus and args.focus != 'auto' and not first <= int(args.focus) < first+len(rows):
        p.error('Focus frame is outside the inspected range')
    dest.mkdir(parents=True)
    with (dest/'frames.csv').open('w', newline='') as f:
        out = csv.writer(f)
        out.writerow(['frame_zero_based', 'approx_s', 'mean_luma', 'delta_luma', 'black_fraction', 'white_fraction'])
        out.writerows(rows)
    changes = sorted(r[3] for r in rows[1:])
    out = {
        'file':src.name, 'stream':meta, 'decoded_frames':len(rows), 'roi':args.roi,
        'time_basis':'frame / average FPS, approximate for VFR',
        'median_delta':changes[len(changes)//2], 'p95_delta':changes[int(.95*(len(changes)-1))],
        'still_threshold':args.threshold,
        'longest_still_runs':[{'first':a, 'last':b, 'seconds':round((b-a)/fps, 4)} for a,b in runs[:6]],
        'largest_changes':[{'frame':r[0], 'seconds':r[1], 'delta':r[3]} for r in sorted(rows[1:], key=lambda x:-x[3])[:8]],
        'nearly_black':[r[0] for r in rows if r[4]>.97][:30],
        'nearly_white':[r[0] for r in rows if r[5]>.97][:30]
    }
    out['start_frame'], out['end_frame_exclusive'] = first, first+len(rows)
    if not args.no_sheet:
        out['sheet_frames'] = sheet(src, dest/'sheet.jpg', first, len(rows))
        if args.focus:
            focus = out['largest_changes'][0]['frame'] if args.focus == 'auto' else int(args.focus)
            left = max(first, min(focus-4, first+len(rows)-9))
            out['focus_frames'] = sheet(src, dest/'focus.jpg', left, min(9, len(rows)), True)
    string = json.dumps(out, indent=2, ensure_ascii=False)
    (dest/'report.json').write_text(string+'\n',encoding='utf-8')
    print(string)


if __name__ == '__main__':
    try:
        main()
    except (OSError, ValueError, RuntimeError, sp.CalledProcessError, KeyError, IndexError, ZeroDivisionError) as e:
        sys.exit(f'Could not inspect video: {e}')
