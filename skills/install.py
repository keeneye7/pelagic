#!/usr/bin/env python3
"""Install the five standalone Pelagic skills. Existing edits are preserved."""
import argparse
from pathlib import Path
import filecmp
import os
import shutil
import sys

names = ('ride-studio','x-reference-lab','ride-worlds','webgl-motion-review','indoor-trainer-game')
here=Path(__file__).resolve().parent


def matches(a,b):
    if not b.is_dir() or b.is_symlink():
        return False
    for p in a.rglob('*'):
        if p.is_file() and (not (b/p.relative_to(a)).is_file() or
                not filecmp.cmp(p,b/p.relative_to(a),shallow=False)):
            return False
    return True


def main():
    p=argparse.ArgumentParser(description=__doc__)
    home=Path(os.environ.get('CODEX_HOME') or Path.home()/'.codex')
    p.add_argument('--dir',type=Path,default=home/'skills',help='target skill directory')
    p.add_argument('--check',action='store_true',help='report only, no filesystem changes')
    args=p.parse_args()
    root=args.dir.expanduser().resolve()
    pending=[]
    conflict=False
    for name in names:
        a,b=here/name,root/name
        if not (a/'SKILL.md').is_file() or any(x.is_symlink() for x in a.rglob('*')):
            sys.exit(f'Incomplete skill or symlink in source: {name}')
        if b.exists() or b.is_symlink():
            if matches(a,b):
                print('Already installed',b)
            else:
                print('Preserving existing skill',b)
                conflict=True
        else:
            pending.append(name)
            print('New',b)
    if conflict:
        sys.exit('No files changed. Resolve the existing name or use --dir.')
    if not args.check:
        for name in pending:
            shutil.copytree(here/name,root/name)
            if not matches(here/name,root/name):
                sys.exit(f'Could not verify {name}')
            print('Installed',name)


if __name__=='__main__':
    main()
