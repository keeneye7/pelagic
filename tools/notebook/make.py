#!/usr/bin/env python3
"""Build a portable, offline study of the five Pelagic scenes from the game's own recordings."""
import argparse
import base64
import csv
import json
from pathlib import Path
import runpy
import subprocess
from tempfile import TemporaryDirectory

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
# All offsets refer to the 0.9 shot list in src/takes.js and tools/replay.mjs.
CUTS = {
    'wave': ('wave', [(0, 15)]),
    'snow': ('tour', [(0, 8.5), (47, 5)]),
    'pass': ('downhill', [(8, 15)]),
    'island': ('tour', [(52, 16)]),
    'sky': ('tour', [(96.5, 17.5)]),
}


def number(data):
    return float(data.strip().decode('ascii'))


def duration(path):
    return number(subprocess.check_output([
        'ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=duration',
        '-of', 'default=nw=1:nk=1', str(path)
    ]))


def clips(args):
    for name, seconds in [('tour', 120), ('wave', 15), ('downhill', 48)]:
        path = getattr(args, name)
        if not path.is_file() or abs(duration(path) - seconds) > .04:
            raise ValueError(f'Expected the {seconds}-second {name} recording')
    args.media.mkdir(parents=True, exist_ok=False)
    for scene, (name, pieces) in CUTS.items():
        print('Cut', scene, flush=True)
        raw = str(getattr(args, name).resolve())
        with TemporaryDirectory() as scratch:
            pieces_out = []
            for n, (start, seconds) in enumerate(pieces):
                target = Path(scratch) / f'{n}.mp4'
                subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-n', '-ss', str(start),
                    '-i', raw, '-t', str(seconds), '-map', '0:v:0', '-an', '-vf',
                    'fps=30,scale=960:540:flags=lanczos', '-c:v', 'libx264', '-crf', '23',
                    '-preset', 'medium', '-g', '30', '-pix_fmt', 'yuv420p', '-colorspace','bt709',
                    '-color_primaries','bt709','-color_trc','bt709', str(target)], check=True)
                pieces_out.append(f'file {n}.mp4\n')
            listing = Path(scratch) / 'parts.txt'
            listing.write_text(''.join(pieces_out), encoding='utf-8')
            path = args.media / (scene + '.mp4')
            subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-n', '-f', 'concat',
                '-i', str(listing), '-c', 'copy', '-movflags', '+faststart', str(path)], check=True)
            target_length = sum(p[1] for p in pieces)
            if abs(duration(path) - target_length) > .04:
                raise ValueError('Unexpected length for ' + scene)
            subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-n', '-i', str(path),
                '-frames:v','1','-q:v','2',str(args.media / (scene + '.jpg'))], check=True)


def data_url(path, mime):
    return 'data:' + mime + ';base64,' + base64.b64encode(path.read_bytes()).decode('ascii')


def page(args):
    ledger = runpy.run_path(str(ROOT / 'skills/x-reference-lab/scripts/ledger.py'))
    csv_path = ROOT / 'docs/sources.csv'
    if ledger['report'](csv_path) != (ROOT / 'docs/RESEARCH.md').read_text(encoding='utf-8'):
        raise ValueError('Refresh the research ledger before making a notebook')
    with csv_path.open(encoding='utf-8-sig', newline='') as file:
        refs = list(csv.DictReader(file))
    for ref in refs:
        for field in ('source', 'primary'):
            if ref[field]:
                ref[field] = ledger['url'](ref[field])
    plan = json.loads((HERE / 'chapters.json').read_text(encoding='utf-8'))
    if list(CUTS) != [s['name'] for s in plan['scenes']]:
        raise ValueError('Each chapter needs a clip in script order')
    topics = {r['topic'] for r in refs}
    if len(topics) != len(refs) or topics != {t for s in plan['scenes'] for t in s['sources']}:
        raise ValueError('Use a unique topic for each row and assign every source to a chapter')
    for scene in plan['scenes']:
        name = scene['name']
        length = sum(d for _, d in CUTS[name][1])
        cues = [c[0] for c in scene['cues']]
        if not cues or cues != sorted(set(cues)) or cues[0] != 0 or cues[-1] >= length:
            raise ValueError('Check cue times for ' + name)
        if scene['skill'] not in plan['skills']:
            raise ValueError('Missing skill for ' + name)
        scene['duration'] = length
        scene['movie'] = data_url(args.media / (name+'.mp4'), 'video/mp4')
        scene['poster'] = data_url(args.media / (name+'.jpg'), 'image/jpeg')
    plan['refs'] = refs
    # Treat even locally authored captions and research links as plain data.
    content = json.dumps(plan, ensure_ascii=False, separators=(',', ':')).replace('<', r'\u003c')
    html = (HERE / 'notebook.html').read_text(encoding='utf-8')
    assert html.count('%%DATA%%') == 1
    args.out.parent.mkdir(exist_ok=True, parents=True)
    with args.out.open('x', encoding='utf-8') as f:
        f.write(html.replace('%%DATA%%', content))
    print(args.out, f'{args.out.stat().st_size / 2**20:.1f} MiB', len(refs), 'notes')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    cmd = parser.add_subparsers(dest='action', required=True)
    cut = cmd.add_parser('clips', help='Extract five silent scenes with FFmpeg')
    for key in ('tour', 'wave', 'downhill', 'media'):
        cut.add_argument('--'+key, type=Path, required=True)
    build = cmd.add_parser('page', help='Package the scenes with observations and reusable prompts')
    build.add_argument('--media', type=Path, required=True)
    build.add_argument('--out', type=Path, required=True)
    options = parser.parse_args()
    (clips if options.action == 'clips' else page)(options)
