"""Project three rock scans onto a continuous escarpment and pack loose stones.
Run after installing the tools/geo dependencies. This is an offline compiler.
"""
from flora import ROOT, ff, primitives, save_mesh, sources, unit
from pathlib import Path
from tempfile import TemporaryDirectory
from scipy.ndimage import gaussian_filter
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
import numpy as np
import argparse
import gzip
import os
import subprocess
import struct


def surface(texture):
    data = ff(['-i', texture, '-vf', 'scale=2048:2048', '-frames:v', '1',
               '-f', 'rawvideo', '-pix_fmt', 'rgb24', 'pipe:1'])
    assert len(data) == 2048**2*3
    return data


def encode(array, target, q=3):
    h, w, _ = array.shape
    image = np.clip(np.round(array*255), 0., 255.).astype('uint8')
    ff(['-n', '-f', 'rawvideo', '-s', f'{w}x{h}', '-pix_fmt', 'rgb24', '-i', 'pipe:0',
        '-frames:v', '1', '-pix_fmt', 'yuvj444p', '-q:v', str(q), '-threads', '1',
        target], image.tobytes())


def bake(folder, output, tmp):
    exe = tmp/'strata'
    subprocess.run([os.environ.get('CXX', 'c++'), '-std=c++17', '-O3',
                    ROOT/'strata.cpp', '-o', exe], check=True)
    raw = tmp/'surface.bin'
    with raw.open('wb') as f:
        for name in ['coastal_cliff_02', 'namaqualand_cliff_02', 'rock_face_01']:
            p, n, uv, idx = next(primitives(folder, name, '2k'))
            f.write(struct.pack('<II', len(p), len(idx)))
            f.write(np.column_stack((p, n, uv)).astype('<f4').tobytes())
            f.write(idx.astype('<u4').tobytes())
            for k in ['diff', 'nor_gl', 'arm']:
                f.write(surface(folder/(name+'_'+k+'_2k.jpg')))
    with raw.open('rb') as f:
        data = subprocess.check_output([exe], stdin=f)
    # Resolve 2x2 coverage in the linear colour approximation. Compute crevice
    # darkening and local height, with toroidal wrap through every filter.
    frame = np.frombuffer(data, dtype='<f4').reshape(1024, 2, 2048, 2, 7)
    z = frame[..., 0].mean((1, 3))
    rgb = np.sqrt((frame[..., 1:4]**2).mean((1, 3)))
    xy = frame[..., 4:6].mean((1, 3))
    occlusion = np.zeros_like(z)
    for step in [1, 3, 7, 14, 28, 56, 112]:
        for axis in [0, 1]:
            for shift in [-step, step]:
                delta = (np.roll(z, shift, axis)-z)/(.06+step*(56./2048))
                occlusion += np.maximum(0., delta/np.sqrt(1+delta*delta))
    near = z-gaussian_filter(z, 23., mode='wrap')
    luminance = rgb@np.array([.299, .587, .114], np.float32)
    detail = luminance-gaussian_filter(luminance, 5.1, mode='wrap')
    rgb = rgb + detail[..., None]*.338
    rgb *= (np.clip(1.158-.028*occlusion+.086*near, .48, 1.27))[..., None]
    encode(rgb, output/'strata.jpg', 2)
    encode(np.dstack((.5+.5*xy, .5+z*.104)), output/'strata-slope.jpg', 3)


def reduce_stone(p, n, uv, triangles, step, wide):
    # Cluster in position space, but keep separate UV islands separate. The
    # split vertices share one averaged position, so the seams stay closed.
    triangles = triangles.astype(np.int32)
    starts, ends = triangles.ravel(), np.roll(triangles, 1, axis=1).ravel()
    graph = coo_matrix((np.ones(len(starts)), (starts, ends)), shape=(len(p),)*2)
    _, islands = connected_components(graph, directed=False)
    vox = np.floor(p/step).astype('int64')
    cell = vox[:, 0]*1000000+vox[:, 1]*1000+vox[:, 2]

    def cluster(keys, values):
        _, ids, count = np.unique(keys, return_inverse=True, return_counts=True)
        return ids, np.stack([np.bincount(ids, x)/count for x in values.T], 1)
    share, points = cluster(cell, p)
    ids, records = cluster(cell*100000+islands, np.column_stack((points[share], n, uv)))
    keep = np.all(share[triangles] != np.roll(share[triangles], 1, axis=1), axis=1)
    faces = ids[triangles[keep]]
    _, unique = np.unique(np.sort(faces, axis=1), axis=0, return_index=True)
    used, index = np.unique(faces[np.sort(unique)].ravel(), return_inverse=True)
    a = records[used]
    # Unit bounding radius in XZ prevents crossing into tight corners.
    q = a[:, :3]
    scale = np.array([wide, 1., 1.])
    q -= .5*(q.min(0)+q.max(0))
    q *= scale
    q[:, 1] *= 1.44
    scale[1] *= 1.44
    q /= np.max(np.linalg.norm(q[:, [0, 2]], axis=1))
    return q, unit(a[:, 3:6]/scale), a[:, 6:], index.reshape(-1, 3)


def boulders(folder, output):
    name = 'rock_moss_set_01'
    model = list(primitives(folder, name, '2k'))
    binary = bytearray(b'RSF1')
    for i, step, ratio in [(2, .082, 1.12), (3, .11, .93), (1, .118, 1.14)]:
        mesh = reduce_stone(*model[i], step, ratio)
        p = mesh[0]
        save_mesh(binary, mesh, np.clip(.786+.397*p[:, 1], .36, 1.))
    (output/'pali.bin').write_bytes(gzip.compress(binary, compresslevel=8, mtime=0))
    for mode, size in [('diff', 1536), ('nor_gl', 1024)]:
        ff(['-i', folder/(name+'_'+mode+'_2k.jpg'), '-vf', f'scale={size}:{size}:flags=lanczos',
            '-frames:v', '1', '-pix_fmt', 'yuvj444p', '-q:v', '3', '-threads', '1',
            output/('pali-'+mode+'.jpg')])


if __name__ == '__main__':
    arg = argparse.ArgumentParser(description=__doc__)
    arg.add_argument('--cache', required=True, type=Path)
    arg.add_argument('--out', required=True, type=Path)
    arg.add_argument('--fetch', action='store_true')
    options = arg.parse_args()
    options.out.mkdir()
    sources(options.cache, options.fetch, 'rock-sources.json')
    with TemporaryDirectory() as temp:
        bake(options.cache, options.out, Path(temp))
    boulders(options.cache, options.out)
