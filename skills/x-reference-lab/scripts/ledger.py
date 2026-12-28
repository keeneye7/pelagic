#!/usr/bin/env python3
"""Turn a human-reviewed UTF-8 CSV into a linked, offline research log."""
import argparse
import csv
from pathlib import Path
import re
import sys
from urllib.parse import parse_qs, urlsplit, urlunsplit

FIELDS = ('topic', 'source', 'evidence', 'time', 'observed', 'experiment', 'result', 'primary')


def url(text):
    x = urlsplit(text.strip())
    host = (x.hostname or '').lower()
    if (x.scheme != 'https' or not host or x.username or x.password or
            any(c.isspace() or c in '<>|()"' for c in text)):
        raise ValueError('Use a direct HTTPS page URL without credentials, spaces or brackets')
    if host in ('twitter.com', 'www.twitter.com', 'x.com', 'www.x.com', 'mobile.twitter.com'):
        match = re.fullmatch(r'/([A-Za-z0-9_]{1,15})/status/(\d+)(?:/(?:photo|video)/\d+)?/?', x.path)
        if not match:
            raise ValueError('Use a post permalink instead of a profile, search or short link')
        return 'https://x.com/'+match[1]+'/status/'+match[2]
    if host in ('www.youtube.com', 'youtube.com', 'youtu.be'):
        video = x.path.strip('/') if host=='youtu.be' else parse_qs(x.query).get('v',[''])[0]
        if not re.fullmatch(r'[a-zA-Z0-9_-]{11}',video):
            raise ValueError('Use a YouTube watch link and record the time separately')
        return 'https://www.youtube.com/watch?v='+video
    # The two reviewed city pages redirect to a blank page without the
    # public menu number. No other query strings or fragments are needed.
    seoul = {'/www/contents/856.do':'mid=536', '/www/contents/660.do':'mid=438'}
    if (x.netloc == 'hangang.seoul.go.kr' and seoul.get(x.path) == x.query and not x.fragment):
        return urlunsplit(('https', host, x.path, x.query, ''))
    if x.query:
        raise ValueError('Remove tracking parameters, tokens and other query strings from primary links')
    return urlunsplit(('https', x.netloc, x.path, '', x.fragment))


def safe(text):
    return ' '.join(text.split()).replace('\\','\\\\').replace('|',r'\|').replace('<','&lt;').replace('>','&gt;').replace('[',r'\[').replace(']',r'\]')


def report(path):
    data = ['# 레퍼런스와 구현 실험', '',
        '화면 관찰, 제작자 설명, 원문 문서를 구분했습니다. 시험 결과는 이 프로젝트의 렌더링과 측정 범위에 한정됩니다.',
        '', '| 장면과 출처 | 확인 근거 | 관찰한 특징 | 구현한 실험 | 결과와 제약 |',
        '| --- | --- | --- | --- | --- |']
    labels = {'seen':'직접 관찰','author':'작성자 설명','docs':'원문 문서','unavailable':'미확인'}
    seen=set()
    with path.open(encoding='utf-8-sig', newline='') as f:
        csv_rows = csv.DictReader(f)
        if tuple(csv_rows.fieldnames or ()) != FIELDS:
            raise ValueError('Required CSV header: '+','.join(FIELDS))
        for i, row in enumerate(csv_rows,2):
            if None in row or not all((row.get(k) or '').strip() for k in FIELDS if k not in ('primary','time')):
                raise ValueError(f'Row {i} has missing or extra fields')
            kind=row['evidence'].strip()
            if kind not in labels or (kind=='seen' and not row['time'].strip()):
                raise ValueError(f'Row {i}: seen needs a time or scene anchor. Use seen, author, docs, unavailable')
            src=url(row['source'])
            key=(src,kind,row['time'],row['topic'])
            if key in seen:
                raise ValueError(f'Row {i}: duplicate entry')
            seen.add(key)
            label=f"[{safe(row['topic'])}]({src})"
            if (row.get('primary') or '').strip():
                label+=' · [원문]('+url(row['primary'])+')'
            basis=labels[kind]+' '+safe(row['time'])
            cells=[label,basis]+[safe(row[k]) for k in ('observed','experiment','result')]
            data.append('| '+' | '.join(cells)+' |')
    if not seen:
        raise ValueError('No records')
    return '\n'.join(data)+'\n'


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('csv',type=Path)
    parser.add_argument('--out',type=Path,help='Create a new Markdown file. Defaults to stdout')
    args=parser.parse_args()
    text=report(args.csv)
    if args.out:
        with args.out.open('x',encoding='utf-8') as f:
            f.write(text)
    else:
        print(text,end='')


if __name__=='__main__':
    try:
        main()
    except (OSError, ValueError, csv.Error) as e:
        sys.exit(str(e))
