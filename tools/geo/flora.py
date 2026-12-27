"""Build the Pelagic vegetation meshes and leaf cards from scanned plants.

Uses NumPy/SciPy for vertex clustering and visibility, a C++17 rasterizer
for coverage, and FFmpeg to decode and pack the game textures. Input URLs
and SHA-256 digests are pinned in plant-sources.json.
"""
import argparse
import gzip
import hashlib
import json
import os
from pathlib import Path
import struct
import subprocess
from tempfile import TemporaryDirectory
import numpy as np
from scipy.ndimage import gaussian_filter, map_coordinates
from scipy.spatial.transform import Rotation

ROOT = Path(__file__).parent


def sources(folder, fetch):
    manifest = json.loads((ROOT / 'plant-sources.json').read_text())
    folder.mkdir(exist_ok=True)
    for file, (url, digest) in manifest.items():
        path = folder / file
        if not path.exists() and fetch:
            subprocess.run(['curl', '-A', 'Pelagic open source WebGL game asset build',
                            '-fLsS', '--retry', '2', url, '-o', path], check=True)
        if hashlib.sha256(path.read_bytes()).hexdigest() != digest:
            raise ValueError('Unexpected input version ' + file)


def primitives(folder, name, size='1k'):
    data = json.loads((folder / (name+'_'+size+'.gltf')).read_text())
    source = (folder / (name+'.bin')).read_bytes()

    def read(index):
        a = data['accessors'][index]
        block = data['bufferViews'][a['bufferView']]
        assert not block.get('byteStride') and not a.get('sparse')
        dtype = {5123: '<u2', 5125: '<u4', 5126: '<f4'}[a['componentType']]
        cols = {'VEC3': 3, 'VEC2': 2, 'SCALAR': 1}[a['type']]
        off = block.get('byteOffset', 0)+a.get('byteOffset', 0)
        return np.frombuffer(source, dtype=dtype, offset=off, count=a['count']*cols).reshape(-1, cols)

    for node in data['nodes']:
        for prim in data['meshes'][node['mesh']]['primitives']:
            a = prim['attributes']
            xyz, n, uv = (read(a[k]) for k in ('POSITION', 'NORMAL', 'TEXCOORD_0'))
            # These sets are laid out in rows in the model file. Recenter
            # each plant without changing the branch or leaf transforms.
            if 'rotation' in node:
                rot = Rotation.from_quat(node['rotation'])
                xyz, n = rot.apply(xyz), rot.apply(n)
            if 'scale' in node:
                scale = np.array(node['scale'])
                xyz, n = xyz*scale, unit(n/scale)
            yield (xyz, n, uv, read(prim['indices']).reshape(-1, 3))


def unit(v):
    return v/np.maximum(1e-8, np.linalg.norm(v, axis=1, keepdims=True))


def ff(args, data=None):
    return subprocess.run(['ffmpeg', '-nostdin', '-loglevel', 'error', *args],
                          input=data, check=True, stdout=subprocess.PIPE).stdout


def texture(p, alpha=None):
    inputs = ['-i', p]
    if alpha:
        inputs += ['-i', alpha, '-filter_complex',
                   '[0:v]scale=1024:1024,format=rgba[c];[1:v]scale=1024:1024,format=gray[m];[c][m]alphamerge']
    else:
        inputs += ['-vf', 'scale=1024:1024']
    raw = ff([*inputs, '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'rgba', 'pipe:1'])
    assert len(raw) == 4*1024*1024
    return raw


def encode(raw, dest, size, threshold):
    ff(['-n', '-f', 'rawvideo', '-s', size, '-pix_fmt', 'rgba', '-i', 'pipe:0',
        '-lavfi', 'split[x][p];[p]palettegen=max_colors=256:transparency_color=000000[pal];'
        '[x][pal]paletteuse=dither=none:alpha_threshold='+str(threshold),
        '-frames:v', '1', '-compression_level', '9', dest], raw)


def cells(p, size):
    index = np.floor(p/size).astype('int32')
    key = index[:, 0]*2000000 + index[:, 1]*1200 + index[:, 2]
    _, ids, weights = np.unique(key, return_inverse=True, return_counts=True)
    ids = ids.reshape(-1)

    def mean(a):
        return np.stack([np.bincount(ids, k)/weights for k in a.T], 1)
    return ids, weights, mean


def simplify(surface, step):
    p, n, uv, ix = surface
    ids, count, mean = cells(p, step)
    points = mean(p)
    tris = ids[ix]
    keep = np.all(tris != np.roll(tris, 1, axis=1), axis=1)
    tris = tris[keep]
    _, unique = np.unique(np.sort(tris, axis=1), axis=0, return_index=True)
    return points, unit(mean(n)), mean(uv), tris[np.sort(unique)]


def exposure(tree):
    """March a coarse occlusion field from the crown toward the sky."""
    leaves = tree[1][0]
    cell = .083
    origin = leaves.min(0)-2.05
    grid = np.floor((leaves-origin)/cell).astype('int32')
    d = np.zeros(grid.max(0)+26, np.float32)
    np.add.at(d, tuple(grid.T), 1)
    d = gaussian_filter(np.minimum(1., d/53.), 1.42)
    light = np.zeros_like(d)
    for s in [1, 3, 6, 10, 15, 21]:
        for a, b in [(1, 0), (-1, 0), (0, -1), (0, 1)]:
            light += np.roll(d, (-s*a, -s, -s*b), axis=(0, 1, 2))
    ao = .386+.614*np.exp(-light*.263)

    def sample(x):
        return map_coordinates(ao, ((x-origin)/cell).T, order=1, mode='nearest')
    return sample


def save_mesh(out, surf, ao):
    p, n, uv, ix = surf
    assert len(p) < 65535 and np.max(np.abs(p)) < 7.99
    vertices = np.column_stack((p*4096, n.clip(-1, 1)*32767,
                                uv.clip(0., 1.)*32767, ao.clip(0, 1)*32767))
    out.extend(struct.pack('<II', len(p), ix.size))
    out.extend(np.rint(vertices).astype('<i2').tobytes())
    out.extend(ix.astype('<u2').tobytes())
    print('mesh', len(p), len(ix))


def plant(folder, name, binary, output):
    model = list(primitives(folder, name))
    # Keep recognisable fronds and veins intact on two asymmetric variants.
    for i in ([0, 2] if name == 'fern_02' else [1, 3]):
        p, n, uv, face = model[i]
        y = p[:, 1]
        top = np.clip(y/max(.01, y.max()), 0., 1.)
        ao = .52 + .48*np.sqrt(top)
        save_mesh(binary, (p, n, uv, face), ao)
    src = texture(folder/(name+'_diff_1k.jpg'), folder/(name+'_alpha_1k.png'))
    encode(src, output/(name+'.png'), '1024x1024', 93)


def light_views(tree, ao, tmp, folder, name, views):
    shades = [.847, 1.59, .89]
    tails = ['_', '_leaves_', '_branches_']
    # Send tightly packed triangles and their pinned source maps to the
    # renderer. No user photos or video frames are part of the build.
    raw = tmp/'stage.bin'
    with raw.open('wb') as out:
        for i, (p, n, uv, face) in enumerate(tree):
            diffuse = np.clip(.89 + n[:, 1]*.16 + n[:, 0]*.13 + n[:, 2]*.078, .66, 1.14)
            light = shades[i]*(.4+.78*ao(p))*diffuse
            out.write(struct.pack('<II', len(p), len(face)))
            out.write(np.column_stack((p, uv, light)).astype('<f4').tobytes())
            out.write(face.astype('<u4').tobytes())
            stem = name+tails[i]
            alpha = folder/(stem+'alpha_1k.png') if i == 1 else None
            out.write(texture(folder/(stem+'diff_1k.jpg'), alpha))
        out.write(np.array(views, '<f4').tobytes())
    with raw.open('rb') as inp:
        data = subprocess.check_output([tmp/'crown'], stdin=inp)
    return np.frombuffer(data, 'uint8').reshape(3, 512, 512, 4)


def crown(folder, name, kind, binary, atlas, tmp):
    tree = list(primitives(folder, name))
    sun = exposure(tree)
    bark = simplify(tree[0], .048 if kind == 0 else .044)
    limbs = simplify(tree[2], .068)
    for surface in [bark, limbs]:
        save_mesh(binary, surface, sun(surface[0]))
    # A close crown is formed of real clump centres distributed throughout
    # its volume. Each stamp includes a cluster of true leaf silhouettes.
    p, n, uv, face = tree[1]
    k = .216 if kind == 0 else .19
    _, weights, mean = cells(p, k)
    keep = weights > 47
    centres = mean(p)[keep]
    light = sun(centres)
    size = np.clip(np.sqrt(weights[keep]/870.), .56, 1.37)*k*2.07
    points = np.column_stack((centres, light, size))
    binary.extend(struct.pack('<I', len(centres)))
    binary.extend(points.astype('<f4').tobytes())
    print(name, len(centres), 'shoots')
    lo, hi = p.min(0), p.max(0)
    extent = max(np.max(hi-lo), hi[1])*1.06
    centre = .5*(lo+hi)
    views = [[centre[0], extent*.485, centre[2], extent, 0., .068, 0.]]
    for ang in [.38, 2.42]:
        direction = np.array([np.sin(ang), .614, np.cos(ang)])
        scores = (centres-centre)@direction + .213*np.minimum(size/k, 1.36)
        pivot = centres[np.argmax(scores)]-direction*.143
        views.append([*pivot, k*2.69, ang, .14, 1.])
    batch = light_views(tree, sun, tmp, folder, name, views)
    for tile, image in zip([12+kind, 8+kind*2, 9+kind*2], batch):
        y, x = divmod(tile, 4)
        atlas[y*512:y*512+512, x*512:x*512+512] = image


def bake(folder, base, output, tmp):
    subprocess.run([os.environ.get('CXX', 'c++'), '-std=c++17', '-O3',
                    ROOT/'crown.cpp', '-o', tmp/'crown'], check=True)
    binary = bytearray(b'PRT1')
    raw = ff(['-i', base, '-f', 'rawvideo', '-pix_fmt', 'rgba', 'pipe:1'])
    atlas = np.frombuffer(raw, 'uint8').reshape((2048, 2048, 4)).copy()
    for i in [0, 1]:
        crown(folder, f'island_tree_0{i+1}', i, binary, atlas, tmp)
    plant(folder, 'fern_02', binary, output)
    plant(folder, 'shrub_02', binary, output)
    encode(atlas.tobytes(), output/'canopy.png', '2048x2048', 96)
    (output/'grove.bin').write_bytes(gzip.compress(binary, compresslevel=8, mtime=0))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--cache', required=True, type=Path)
    parser.add_argument('--fetch', action='store_true')
    parser.add_argument('--base', required=True, type=Path, help='canopy.png from tools/bake.sh')
    parser.add_argument('--out', required=True, type=Path)
    args = parser.parse_args()
    args.out.mkdir()
    sources(args.cache, args.fetch)
    with TemporaryDirectory() as tmp:
        bake(args.cache, args.base, args.out, Path(tmp))
