"""Build small game-ready surfaces from GNM Head & Body v4 (Apache 2.0).

Run from the repository root after preparing the pinned inputs in README.md.
This is a shape model, not a photo or a likeness of a real person. No
cameras, scans or network requests are involved in this baking step.
"""
from pathlib import Path
import sys, json, hashlib, struct
import numpy as np
import trimesh
from trimesh.ray.ray_pyembree import RayMeshIntersector
from scipy.ndimage import gaussian_filter1d

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'public' / 'rider'
SOURCE = Path(sys.argv[1]).resolve()
sys.path.insert(0, str(SOURCE / 'GNM'))
from gnm.shape import semantic_sampler as sampler

def checked(name, digest):
    path = SOURCE / name
    if hashlib.sha256(path.read_bytes()).hexdigest() != digest:
        raise ValueError(f'Wrong input revision: {name}')
    return np.load(path, allow_pickle=False)

def write_arrays(path, arrays):
    directory, body = {}, bytearray()
    for name, data in arrays.items():
        d = np.ascontiguousarray(data)
        directory[name] = [d.dtype.str, list(d.shape), len(body)]
        body.extend(d.tobytes())
        body.extend(bytes(-len(body) % 4))
    header = json.dumps(directory, separators=(',', ':')).encode()
    header += b' ' * (-len(header) % 4)
    path.parent.mkdir(exist_ok=True)
    path.write_bytes(struct.pack('<4sI', b'RID1', len(header)) + header + body)
    print(path.name, len(header) + len(body) + 8, 'bytes')

def rounded(a):
    assert np.abs(a).max() < .32767
    return np.rint(a * 100000).astype('<i2')

def unit(a):
    return a / np.maximum(1e-10, np.linalg.norm(a, axis=-1, keepdims=True))

def fade(lo, hi, x):
    a = np.clip((x-lo)/(hi-lo), 0, 1)
    return a*a*(3-2*a)

def bell(x, center, width):
    return np.exp(-((x-center)/width)**2)

def occlusion(vertices, tris):
    """Local visibility at ears, eyelids, lips and nostrils. Fixed directions."""
    model = trimesh.Trimesh(vertices, tris, process=False)
    ray = RayMeshIntersector(model)
    normals = model.vertex_normals
    indices = np.arange(72) + .5
    y = 1 - 2 * indices / len(indices)
    radius = np.sqrt(1-y*y)
    theta = 2.3999632 * indices
    dirs = np.stack([np.cos(theta)*radius, y, np.sin(theta)*radius], axis=-1)
    origins = vertices + normals * .00024
    total = np.zeros(len(vertices))
    dark = np.zeros(len(vertices))
    for d in dirs:
        weight = np.maximum(0, normals @ d)
        use = np.flatnonzero(weight > 0)
        hits, ids, _ = ray.intersects_location(origins[use], np.tile(d, (len(use),1)), multiple_hits=False)
        if len(ids):
            falloff = np.exp(-np.linalg.norm(hits - origins[use[ids]], axis=-1) / .025)
            dark[use[ids]] += falloff * weight[use[ids]]
        total += weight
    return np.round(255 * np.clip(1 - dark / np.maximum(.01, total), 0, 1)).astype('u1')

def heads(data):
    g = checked('gnm_head.npz', '89bfb586614cf9baf7afbbe552877d6e96ea9d1877117fb8d01ebca0b0a2fc44')
    group = {str(n): a > .5 for n, a in zip(g['vertex_group_names'], g['vertex_groups'])}
    root = g['template_vertex_positions']
    shapes = g['vertex_identity_basis']
    expr = g['expression_basis']
    allowed = ((group['skin'] & (root[:,1] > .13)) | group['eye_interiors'])
    tri = g['triangles']
    tri = tri[allowed[tri].all(1)]
    used, indices = np.unique(tri.ravel(), return_inverse=True)
    indices = indices.reshape(-1, 3)
    data['face.index'] = indices.astype('<u2')
    masks = ['upper_lip','lower_lip','irises','pupils','eye_interiors','mouth_sock','ears','eye_sockets']
    data['face.mask'] = sum(group[key][used] * 2**i for i,key in enumerate(masks)).astype('u1')
    ids = sampler.IdentitySampler()
    expression = sampler.ExpressionSampler()
    smile = expression.sample_expression(sampler.Expression.HAPPY, num_samples=48,
                                         rng=np.random.default_rng(510)).mean(0)
    # Head's original v3 semantic decoder also applies to the v4 Head basis.
    # It must never be used directly with the unrelated v4 Body coefficients.
    for female in [False,True]:
        gender = sampler.Gender.FEMALE if female else sampler.Gender.MALE
        base = 'female' if female else 'male'
        rng = np.random.default_rng(748 if female else 290)
        samples = np.array([ids.sample_identity(gender, label, num_samples=48, rng=rng)
                            for label in sampler.Ethnicity])
        mean = samples.mean(1)
        for n, weights in enumerate([[.08,.57,.31,.04],[.49,.05,.38,.08],[.08,.09,.11,.72],[.035,.81,.12,.035]]):
            coeff = np.array(weights) @ mean
            variation = samples[[1,0,3,1][n], [17,12,27,6][n]] - mean[[1,0,3,1][n]]
            coeff = coeff * (1.115 if n==3 else 1.28) + variation * [.25,.53,.46,.269][n]
            v = root + np.tensordot(coeff.astype('f'), shapes, axes=1)
            v += np.tensordot((smile * [.065,.18,.115,.195][n]).astype('f'), expr, axes=1)
            # Align each face to its own optical centre. Preserve eye spacing.
            eyes = v[group['pupils']].mean(0)
            v = v - eyes + np.array([0,0,.094])
            x,y,z = v.T.copy()
            # Art direction for the three adult faces. A continuous warp
            # carries the skin, iris, lids and adjacent vertices together.
            a = np.abs(x)
            cheek = bell(y,-.026,.034)
            front = fade(.02,.081,z)
            lower = fade(.002,-.102,y)
            if female:
                v[:,0] *= 1 - [.104,.05,.07,.088][n]*lower + .019*cheek
                v[:,1] += [.004,.0015,.002,.0038][n]*lower
                orbit = bell(y,.0,.02)*bell(a,.033,.028)*front
                v[:,1] += orbit*(.24*y+.004*(a-.031)/.02)
                v[:,0] += np.sign(x)*orbit*(a-.031)*.074
                v[:,2] += .0027*cheek*front*bell(a,.038,.021)
                v[:,2] += .002*bell(y,-.07,.012)*front
            else:
                v[:,0] *= 1 + [.045,.087,.023,.061][n]*lower
                v[:,2] += .0035*front*(bell(y,.015,.014)+bell(y,-.108,.02))
                v[:,1] -= .0025*lower
            v[:,1] += (.0008+n*.0004)*bell(a,.022,.01)*bell(y,-.072,.01)
            v[:,2] += [.000,.004,-.003,.001][n]*bell(a,.012,.024)*bell(y,-.045,.017)*front
            # Trim the base of the neck to fit inside the kit collar.
            v[:,0] *= 1-.29*fade(-.102,-.165,y)*fade(.078,.014,z)
            v = v[used] * [-1.,1.,-1.]
            key = f'{base}.{n}'
            data[key+'.face'] = rounded(v)
            data[key+'.ao'] = occlusion(v,indices)
            print(key, 'face', len(v), flush=True)


def athlete(g, female):
    """Regularized fit of the independent Body PCA basis to sports blocks."""
    names = list(g['joint_names'])
    identity = [str(n) for n in g['identity_names']]
    v0, j0 = g['template_vertex_positions'], g['template_joint_positions']
    bv, bj = g['vertex_identity_basis'], g['joint_identity_basis']
    ids = np.zeros(len(identity), dtype=np.float32)
    for side in ['left','right']:
        ids[identity.index(f'skel_{side}_arm')] = -.065 if female else .081
        ids[identity.index(f'skel_{side}_leg')] = .032 if female else -.043
        ids[identity.index(f'skel_{side}_knee')] = .035 if female else .025
    modes = [i for i,k in enumerate(identity) if k.startswith('body_')]
    current = v0 + np.tensordot(ids, bv, axes=1)
    joints = j0 + np.tensordot(ids, bj, axes=1)
    derivative = bv[modes]
    skinning = g['skinning_weights']
    trunk = skinning[:4].sum(0) > .24
    rows, desired = [], []
    def fit_axis(indices, axis, width):
        if len(indices) < 4:
            return
        x = current[indices] @ axis
        hi = indices[np.argsort(x)[-4:]]
        lo = indices[np.argsort(x)[:4]]
        rows.append((derivative[:,hi].mean(1)-derivative[:,lo].mean(1)) @ axis)
        desired.append(width-(current[hi].mean(0)-current[lo].mean(0)) @ axis)
    for height, width, depth in [
        (.0,.377 if female else .352,.247),(.08,.335 if female else .324,.226),
        (.192,.253 if female else .295,.198 if female else .221),
        (.244,.261 if female else .303,.199 if female else .23),
        (.342,.321 if female else .357,.248 if female else .254),
        (.395,.334 if female else .397,.251 if female else .268),
        (.454,.331 if female else .394,.206 if female else .237)
    ]:
        selected = np.flatnonzero(trunk & (np.abs(current[:,1]-joints[0,1]-height)<.014))
        fit_axis(selected, np.array([1,0,0]), width)
        fit_axis(selected, np.array([0,0,1]), depth)
    for bone, tip, target in [
        ('arm','elbow',.091 if female else .117),('elbow','hand',.079 if female else .097),
        ('leg','knee',.171 if female else .178),('knee','foot',.106 if female else .12)
    ]:
        for side in ['left','right']:
            i = names.index(side+'_'+bone)
            a = joints[i]
            axis = joints[names.index(side+'_'+tip)]-a
            t = ((current-a) @ axis)/(axis @ axis)
            outward = unit(np.cross(axis,[0,0,1]))
            region = (skinning[i] > .51) & (np.abs(t-(.43 if bone in ['arm','leg'] else .31)) < .048)
            ids_here = np.flatnonzero(region)
            fit_axis(ids_here, outward, target)
            fit_axis(ids_here, unit(np.cross(outward,axis)), target*1.053)
    # The residual coefficients are measured in standard deviations.
    matrix = np.vstack([np.array(rows),.011*np.eye(len(modes))])
    vector = np.r_[np.array(desired),np.zeros(len(modes))]
    ids[modes] = np.clip(np.linalg.lstsq(matrix,vector,rcond=None)[0],-2.9,2.9)
    return v0 + np.tensordot(ids,bv,axes=1), dict(zip(names,joints)), ids

def sample(ray, centers, directions, fallback, limit):
    origins = np.broadcast_to(centers[:,None,:], directions.shape).reshape(-1,3)
    hits, ids, _ = ray.intersects_location(origins, directions.reshape(-1,3), multiple_hits=False)
    baseline = np.broadcast_to(fallback, directions.shape[:2])
    radius = baseline.copy().reshape(-1)
    radius[ids] = np.linalg.norm(hits - origins[ids], axis=1)
    r = radius.reshape(baseline.shape)
    r = np.clip(r, baseline*limit[0], baseline*limit[1])
    return gaussian_filter1d(gaussian_filter1d(r,.62,axis=1,mode='wrap'),.65,axis=0,mode='nearest')

def bodies(data):
    g = checked('gnm_body.npz', '262c7a3ff1a3b28926b3b251324a58c465eace7a8d1950c9da28f41db3556353')
    phi = np.arange(32)*2*np.pi/32
    for female in [False, True]:
        key = 'female' if female else 'male'
        v, joints, _ = athlete(g, female)
        ray = RayMeshIntersector(trimesh.Trimesh(v,g['triangles'],process=False))
        y = np.linspace(.036,.471,37)
        centers = np.column_stack([np.zeros_like(y),joints['hips'][1]+y,
                                    np.interp(y,[.036,.21,.32,.471],[.021,.051,.036,.0])])
        dirs = np.tile(np.column_stack([np.sin(phi),np.zeros_like(phi),-np.cos(phi)]),(len(y),1,1))
        torso = sample(ray,centers,dirs,np.full((len(y),1),.14),(.54,1.48))
        data[key+'.chest'] = rounded(torso)
        print(key,'GNM section widths (mm)',np.rint(1000*(torso[::6,8]+torso[::6,24])).astype(int).tolist(),flush=True)

if __name__=='__main__':
    data={}
    heads(data)
    write_arrays(OUT/'heads.bin',data)
    data={}
    bodies(data)
    write_arrays(OUT/'body.bin',data)
