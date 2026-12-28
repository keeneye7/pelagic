"""Project local fitting guides onto GNM v4 fixed-skeleton identity modes.

Run after bake.py and mesh.py. The browser receives only bounded, sparse
game-space offsets and a vertex index, never a checkpoint or a solver.
"""
import json
import struct

import numpy as np
from scipy.spatial import cKDTree

from bake import OUT, bell, checked, fade, sampler, unit, write_arrays


def read_arrays(name):
    data = (OUT / name).read_bytes()
    magic, size = struct.unpack('<4sI', data[:8])
    assert magic == b'RID1'
    header = json.loads(data[8:8+size])
    return {k: np.frombuffer(data, dtype=t, count=int(np.prod(d)), offset=8+size+i).reshape(d)
            for k, (t, d, i) in header.items()}


def topology(g, use, indices):
    # Reject a new ordering even if its vertex count is unchanged.
    tris = g['triangles']
    used, inv = np.unique(tris[use[tris].all(axis=1)].ravel(), return_inverse=True)
    def sort(f):
        f = f.reshape(-1, 3)
        return f[np.lexsort(f.T)]
    assert np.array_equal(sort(indices), sort(inv))
    return used


def surface_modes(g, used, head=False):
    # Use all Head modes, but only the body_* group from Body. Never
    # project Head coefficients into Body or change the skeletal scale.
    modes = g['vertex_identity_basis']
    if not head:
        select = [i for i, name in enumerate(g['identity_names']) if name.startswith('body_')]
        # Only the two eye joints (outside the cropped body) may move.
        kept = [not k.endswith('_eye') for k in g['joint_names']]
        assert len(select) == 100 and not np.any(g['joint_identity_basis'][select][:, kept])
        modes = modes[select]
    return (modes[:, used, :] * [-1, 1, -1]).transpose(1, 2, 0).copy()


def local_filter(points, sigma):
    # Some shoulder faces in the fitted mesh are very thin. Filter in
    # surface distance units so adjacent points move together even when
    # the bone weight changes quickly across a short edge.
    tree = cKDTree(points)
    m = tree.sparse_distance_matrix(tree, 3*sigma, output_type='coo_matrix').tocsr()
    m.data = np.exp(-.5*(m.data/sigma)**2)
    return m.multiply(1./m.sum(axis=1)).tocsr()


def fit(data, name, modes, weight, guide, limit, kernel, head=False):
    """Ridge fit a smooth directional guide, then pin its outer boundary."""
    use = weight > .0005
    w = np.sqrt(weight[use])[:, None]
    basis = modes[use]
    target = np.asarray(guide, float)[use]
    a = (basis * w[:, :, None]).reshape(-1, modes.shape[2])
    b = (target*w).ravel()
    gram = a.T @ a
    penalty = np.eye(a.shape[1]) * np.trace(gram)/a.shape[1] * .22
    coeff = np.linalg.solve(gram + penalty, a.T @ b)
    field = np.einsum('ijk,k->ij', basis, coeff)
    # A surface mode can move several regions together. Suppress tangential
    # drift, keep the axial length of each limb, then fade to locked rings.
    if not head:
        field[:, 1] *= .15
    delta = (.78*field + .22*target)*weight[use, None]
    dense = np.zeros_like(guide)
    dense[use] = delta
    delta = (kernel @ dense)[use]*fade(.0005, .055, weight[use, None])
    pack(data, name, use, delta, limit)


def pack(data, name, use, delta, limit):
    length = np.linalg.norm(delta, axis=1)
    delta *= np.minimum(1., limit/np.maximum(length, 1.e-9))[:, None]
    # Use one signed byte per component, plus 16-bit sparse vertex IDs.
    # The scale in micrometres is saved alongside each channel.
    step = int(np.ceil(limit * 1e6 / 127))
    raw = np.rint(delta * (1e6/step)).astype(int)
    assert np.abs(raw).max() <= 127
    active = raw.any(1)
    ids = np.flatnonzero(use)[active]
    assert 0 < len(ids) and ids.max() < 65536
    data[name+'.ids'] = ids.astype('<u2')
    data[name+'.xyz'] = (128+raw[active]).astype('u1')
    data[name+'.step'] = np.array([step], '<u2')
    print(name, len(ids), 'vertices, max', round(1000*length.max(), 2), 'mm')


def relax_hands(data, model, p, joints, hand, triangles):
    """Break the straight taper of the rest fingers in the wrist frame."""
    # Fingers are only visible off the bike. Never touch a vertex shared
    # with the portion of the sleeve continuing into a cycling glove.
    can_move = np.ones(len(p), dtype=bool)
    can_move[triangles.ravel()] = False
    new = p.copy()
    for chain in joints:
        _, elbow, wrist = chain[:3]
        side = np.sign(wrist[0])
        members = (p[:, 0]*side > 0) & can_move & (hand > .5)
        down = unit(wrist-elbow)
        lateral = unit(np.array([1., 0., 0.])-down*down[0])
        frame = np.stack([side*lateral, down, np.cross(lateral, down)])
        local = (p[members]-wrist) @ frame.T
        x, d, forward = local.T
        # The thumb opposes the palm. Turn its wide T-pose spread down
        # and inward, preserving the web between thumb and index finger.
        thumb = fade(.031, .059, forward)*fade(.008, .053, d)
        a = .321*thumb
        z = forward-.029
        y = d-.024
        x -= .008*thumb
        d[:] = .024 + y*np.cos(a) + z*np.sin(a)
        forward[:] = .029 + z*np.cos(a) - y*np.sin(a)
        # A common hinge at the knuckles, then a stronger closing arc
        # across the distal phalanges. The little finger starts earlier.
        u,v = np.cos(.392),np.sin(.392)
        front = v*x+u*forward
        outside = u*x-v*forward
        little = fade(.019, -.038, front)
        root = .099-.019*little
        origin = -.021-.002*little
        bend = (.114+.122*little)*fade(-.019, .016, d-root) + .229*fade(.004, .074, d-root)
        bend *= 1.-thumb
        offset, length = outside-origin, d-root
        radial = origin + np.cos(bend)*offset - np.sin(bend)*length
        d[:] = root + np.sin(bend)*offset + np.cos(bend)*length
        x[:] = u*radial+v*front
        forward[:] = -v*radial+u*front
        new[members] = wrist + local @ frame
    delta = np.rint((new-p)*100000.).astype('<i2')
    ids = np.flatnonzero(delta.any(1))
    assert not np.any(~can_move[ids])
    data[model+'.relax.ids'] = ids.astype('<u2')
    data[model+'.relax.xyz'] = delta[ids]


def body(data):
    g = checked('gnm_body.npz', '262c7a3ff1a3b28926b3b251324a58c465eace7a8d1950c9da28f41db3556353')
    mesh = read_arrays('surface.bin')
    skin = g['vertex_groups'][list(g['vertex_group_names']).index('skin')] > .5
    y0 = g['template_vertex_positions'][:, 1] - g['template_joint_positions'][0, 1]
    ids = topology(g, skin & (y0 < .58) & (y0 > -.841), mesh['kit.tri'])
    modes = surface_modes(g, ids)
    arm, clavicle, legs, hand = mesh['kit.zones'].T/255.
    for model in ['male', 'female']:
        name = model + '.'
        p = mesh[name+'surface'].astype(float)/32000.
        kernel = local_filter(p, .009)
        x, y, z = p.T
        side, a = np.sign(x), np.abs(x)
        locked = fade(.521, .481, y) * fade(-.768, -.707, y) * (1-hand)
        trunk = locked * fade(.79, .012, arm)
        axis = np.zeros_like(x)
        def add(key, mask, vector, mm):
            fit(data, name+key, modes, mask, vector/1000., mm/1000., kernel)
        cap = locked * fade(.083, .168, a) * fade(.288, .195, a) * bell(y, .413, .1)
        add('shoulders', cap, np.c_[side*16, axis, 5*np.tanh(z/.063)], 17)
        add('waist', trunk*bell(y, .182, .088),
            np.c_[15*np.tanh(x/.079), axis, 10*np.tanh(z/.074)], 17)
        # The inner seam is shared. Its vertices must not swap sides.
        seat = trunk*bell(y, -.014, .104)*fade(.0, .085, a)
        add('hips', seat, np.c_[side*16*fade(.068, .173, a), axis, 15*np.tanh(z/.105)], 19)
        joints = mesh[name+'bind'].reshape(2, 6, 3)
        ride = mesh['kit.tri'].ravel()[:mesh['ride.count'][0]]
        relax_hands(data, model, p, joints, hand, ride)
        for key, j, center, width, radius, mask in [
            ('arms', 0, .49, .355, 8., arm),
            ('thighs', 3, .42, .355, 12.5, legs*fade(0, .082, a)),
            ('calves', 4, .34, .27, 9., legs)
        ]:
            weights = np.zeros_like(y)
            target = np.zeros_like(p)
            for chain in joints:
                root, tip = chain[j:j+2]
                link = tip-root
                t = ((p-root)@link)/(link@link)
                radial = p-root-t[:, None]*link
                members = root[0]*x > 0
                weight = bell(t, center, width)*fade(-.06, .18, t)*fade(.964, .77, t)
                weights[members] = weight[members]
                target[members] = radius*unit(radial[members])
            add(key, locked*weights*mask, target, radius*1.14)


def face(data):
    g = checked('gnm_head.npz', '89bfb586614cf9baf7afbbe552877d6e96ea9d1877117fb8d01ebca0b0a2fc44')
    mesh = read_arrays('heads.bin')
    groups = dict(zip(g['vertex_group_names'], g['vertex_groups'] > .5))
    use = (groups['skin'] & (g['template_vertex_positions'][:, 1] > .13)) | groups['eye_interiors']
    ids = topology(g, use, mesh['face.index'])
    modes = surface_modes(g, ids, head=True)
    # All ten heads share this topology. Use a conservative common mask
    # to leave eyelids, lashes, mouth, hairline and the animated neck alone.
    heads = np.stack([mesh[k].astype(float)*.00001 for k in mesh if k.endswith('.face')])
    x, y, z = heads.mean(0).T
    a = np.abs(x)
    points = heads.mean(0)
    kernel = local_filter(points, .0038)
    fixed = (mesh['face.mask'] & (1|2|16|32|64|128)) != 0
    allowed = fade(.003, .019, cKDTree(points[fixed]).query(points)[0])
    clearance = heads[:, :, 1] + .05 + .064*fade(.045, .089, -heads[:, :, 2])
    allowed *= fade(.004, .021, clearance.min(0))
    weight = allowed*fade(-.103, -.084, heads[:, :, 1].min(0))*fade(-.021, -.039, heads[:, :, 1].max(0))
    weight *= fade(.012, .065, -z)
    zero = np.zeros_like(x)
    fit(data, 'cheeks', modes, weight*bell(y, -.038, .022)*bell(a, .043, .023),
        np.c_[.0036*np.tanh(x/.021), zero+.0015, zero-.0054], .0062, kernel, True)
    fit(data, 'jaw', modes, weight*bell(y, -.07, .027)*fade(.021, .049, a),
        np.c_[.0063*np.tanh(x/.027), zero-.0011, zero], .0066, kernel, True)
    nose = fade(.0005, .008, cKDTree(points[fixed]).query(points)[0])*fade(-.02, -.035, y)
    fit(data, 'nose', modes, nose*bell(y, -.04, .015)*bell(a, 0., .013)*fade(.077, .099, -z),
        np.c_[zero, zero+.0006, zero-.0042], .0045, kernel, True)

    # Bring the two lips up together for a closed-mouth expression.
    # Retain the GNM cheek motion while suppressing eye and jaw travel.
    semantic = sampler.ExpressionSampler()
    coeff = semantic.sample_expression(sampler.Expression.HAPPY, num_samples=48,
                                       rng=np.random.default_rng(510)).mean(0)
    expression = np.tensordot(coeff.astype('f'), g['expression_basis'], axes=1)[ids]*[-1, 1, -1]
    mouth = fade(.007, .023, a)*fade(.052, .031, a)*bell(y, -.065, .025)
    support = fade(.004, .024, clearance.min(0))*fade(-.018, -.038, heads[:, :, 1].max(0))
    support *= fade(-.101, -.083, y)*fade(.043, .082, -z)
    support *= 1.-.95*bell(a, .0, .016)*bell(y, -.045, .041)
    result = local_filter(points, .006) @ expression
    result[:, 0] *= .42
    result[:, 1] = .46*result[:, 1] + .0034*mouth
    result[:, 2] *= .33
    use = support > .0001
    pack(data, 'smile', use, result[use]*support[use, None], .0056)


if __name__ == '__main__':
    arrays = {}
    body(arrays)
    face(arrays)
    write_arrays(OUT/'forms.bin', arrays)
