"""Fit small, local expression offsets for the original Pelagic cyclists.

Requires the same pinned Head input as bake.py and a matching heads.bin.
No source basis, sampled identity or external captured performance is stored.
"""
import numpy as np
from scipy.spatial import cKDTree

from bake import OUT, bell, checked, fade, sampler, write_arrays
from forms import local_filter, pack, read_arrays, topology


def local_strain(reference, displacement, active):
    """Signed compression in two head-space directions, over a 6 mm patch.

    Estimate the tangent derivatives from the neighbouring rest surface.
    Project displacement gradients onto these tangents. A rigid translation
    or small rigid rotation must not make the lines light up.
    """
    centre = reference[active]
    distance, near = cKDTree(reference).query(centre, k=28)
    offset = reference[near] - centre[:, None, :]
    change = displacement[near] - displacement[active, None, :]
    weight = np.exp(-.5*(distance/.003)**2)*fade(.0065, .004, distance)
    design = offset[:, :, :2]
    transpose = (design*weight[:, :, None]).transpose(0, 2, 1)
    plane = transpose @ design + np.eye(2)*1.e-9
    local = np.linalg.solve(plane, transpose)
    tangent, gradient = local @ offset, local @ change
    response = -(tangent*gradient).sum(2)/np.maximum((tangent*tangent).sum(2), .36)
    assert np.isfinite(response).all()
    return response


def expressions():
    g = checked('gnm_head.npz', '89bfb586614cf9baf7afbbe552877d6e96ea9d1877117fb8d01ebca0b0a2fc44')
    mesh = read_arrays('heads.bin')
    groups = dict(zip(g['vertex_group_names'], g['vertex_groups'] > .5))
    use = (groups['skin'] & (g['template_vertex_positions'][:, 1] > .13)) | groups['eye_interiors']
    ids = topology(g, use, mesh['face.index'])
    heads = np.stack([mesh[k]*.00001 for k in mesh if k.endswith('.face')])
    p = heads.mean(0)
    x, y, z = p.T
    a = np.abs(x)
    fixed = mesh['face.mask'] & (16 | 64 | 128) != 0
    # Keep the exact same eyelid, optical centre, jaw strap, hairline and
    # collar anchors. Feather the support on all eight original shapes.
    distance = cKDTree(p[fixed]).query(p)[0]
    clearance = heads[:, :, 1] + .05 + .064*fade(.045, .089, -heads[:, :, 2])
    free = fade(.002, .012, distance)*fade(.005, .023, clearance.min(0))
    free *= fade(.053, .031, y)*fade(.01, .073, -z)
    free *= fade(.071, .052, a)*fade(-.108, -.09, y)
    assert not free[fixed].any()
    decoder = sampler.ExpressionSampler()
    basis = g['expression_basis'][:, ids]
    data = {}

    def pose(action):
        coeff = decoder.sample_expression(sampler.Expression[action], num_samples=64,
                                          rng=np.random.default_rng(2912)).mean(0)
        return np.tensordot(coeff.astype('f'), basis, axes=1)*[-1., 1., -1.]

    def store(name, amplitude, delta, limit):
        falloff = free*amplitude
        active = falloff > .00001
        pack(data, name, active, delta[active]*falloff[active, None], limit)
        # Measure what the runtime actually moves, including quantization.
        retained = data[name+'.ids']
        motion = np.zeros_like(p)
        motion[retained] = (data[name+'.xyz'].astype(float)-128.)*data[name+'.step'][0]*1.e-6
        pressure = local_strain(p, motion, retained)
        data[name+'.strain'] = np.clip(128 + np.rint(pressure*640), 1, 255).astype('u1')

    # Blend states of the same face, in skull-local axes. A local kernel
    # couples the two lips during a smile, but leaves them free on an intake.
    relaxed = local_filter(p, .0046)
    smile = relaxed @ pose('HAPPY')
    cheek = bell(y, -.052, .033)*fade(.006, .024, a)
    smile[:, 1] += .00185*cheek
    store('relax', fade(-.012, -.04, y)*(.09+.91*fade(.003, .023, a)),
          smile*[.4, .5, .305], .0037)
    effort = relaxed @ (pose('SQUINT')*.58+pose('COMPRESS_FACE')*.24)
    store('brace', fade(-.056, -.027, y), effort, .0027)
    inhale = pose('SURPRISE')*.265 + pose('FUNNELER')*.136
    # Keep the vermilion seam continuous at the corners, where several
    # extremely short edges join the lip to the inside of the mouth.
    join = fade(.009, .020, a)*bell(y, -.066, .021)
    inhale += join[:, None]*((relaxed @ inhale)-inhale)
    # The motion inside the mouth is important to avoid a flat black line.
    store('inhale', fade(-.021, -.058, y), inhale, .0054)
    return data


if __name__ == '__main__':
    write_arrays(OUT/'expressions.bin', expressions())
