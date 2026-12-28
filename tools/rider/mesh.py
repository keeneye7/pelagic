"""Prepare the continuous GNM garment surface, bind landmarks and joint weights.

The three kit cuts share this surface. Gloves replace the last
centimetres of the forearms on the bike. A second draw range restores the
fingers when standing in the fitting room.
"""
import numpy as np
from bake import checked, athlete, fade, bell, occlusion, unit, OUT, write_arrays


def opening(tris, points, top):
    """Walk the directed cut loop, skipping the ankles and interior parts."""
    edges = np.concatenate([tris[:, [0,1]],tris[:, [1,2]],tris[:, [2,0]]])
    _, start, counts = np.unique(np.sort(edges, axis=1), axis=0, return_index=True, return_counts=True)
    cut = edges[start[counts == 1]]
    y = points[cut[:,0], 1]
    nxt = dict(cut[y > .51 if top else y < -.107].tolist())
    i = min(nxt)
    loop = []
    while i in nxt:
        loop.append(i)
        i = nxt.pop(i)
    assert not nxt and i == loop[0]
    return np.array(loop)


def fair(points, tris, zone, ring, rim):
    """Dirichlet solve for the strip between a fixed rim and the unedited skin."""
    from scipy.sparse import coo_matrix, diags
    from scipy.sparse.linalg import spsolve
    edge = np.concatenate([tris[:, [0,1]],tris[:, [1,2]],tris[:, [2,0]]])
    graph = coo_matrix((np.ones(len(edge)), (edge[:,0],edge[:,1])), shape=(len(points),)*2).tocsr()
    graph = graph + graph.T
    laplacian = diags(graph.sum(1).A1) - graph
    zone[ring] = False
    points[ring] = rim
    fixed = ~zone
    points[zone] = spsolve(laplacian[zone][:,zone], -laplacian[zone][:,fixed] @ points[fixed])


def neckline(data, key, body, triangles, female):
    # The two v4 components have different identity spaces, but both
    # boundaries consist of 121 ordered nodes. Match opposite windings,
    # choose the lowest-twist offset, then fair both sides onto one ring.
    import json
    from scipy.ndimage import gaussian_filter1d
    buf = (OUT/'heads.bin').read_bytes()
    start = 8 + int.from_bytes(buf[4:8], 'little')
    index = json.loads(buf[8:start])
    def field(k):
        dtype, shape, offset = index[k]
        return np.frombuffer(buf, dtype, np.prod(shape), start+offset).reshape(shape)
    head = field(key+'3.face') * 1e-5
    faces = field('face.index')
    upper = opening(faces, head, False)
    lower = opening(triangles, body, True)[::-1]
    assert len(upper) == len(lower) == 121
    angle = np.arctan2(head[upper,0], head[upper,2]-.032)
    azimuth = np.arctan2(body[lower,0], body[lower,2]+.013)
    phase = min(range(len(lower)), key=lambda i: (-np.cos(angle-np.roll(azimuth,i))).sum())
    lower = np.roll(lower, phase)
    theta = np.unwrap(angle+np.angle(np.exp(1j*(np.roll(azimuth,phase)-angle)))*.5)
    ref = np.arange(len(theta))*2*np.pi/len(theta)
    theta = ref + gaussian_filter1d(theta-ref, 2, mode='wrap')
    assert np.all(np.diff(theta) > 0)
    rx = .048 if female else .055
    rim = np.stack([rx*np.sin(theta), .555+.003*np.cos(theta), -.013+.047*np.cos(theta)], axis=1)
    fair(body, triangles, (body[:,1]>.516)&(abs(body[:,0])<.096), lower, rim)
    data['kit.bone'][lower] = [4,0,1,2]
    data['kit.weight'][lower] = [255,0,0,0]
    data['kit.zones'][lower] = 0
    sx, sy, sz = head.T
    r = np.maximum(.001, np.hypot(sx/(rx*.941),(sz-.024)/.045))
    frame = np.stack([sx/r,.701+sy,(sz-.024)/r-.013],axis=1)
    zone = sy < -.107
    fair(frame, faces, zone.copy(), upper, rim)
    ids = np.flatnonzero(zone)
    data[key+'seam'] = np.stack([upper,lower],axis=1).astype('<u2')
    data[key+'throat'] = ids.astype('<u2')
    data[key+'collar'] = np.rint(frame[ids]*32000).astype('<i2')



def sew(data):
    g = checked('gnm_body.npz', '262c7a3ff1a3b28926b3b251324a58c465eace7a8d1950c9da28f41db3556353')
    skin = g['vertex_groups'][list(g['vertex_group_names']).index('skin')] > .5
    w = g['skinning_weights']
    # Collapse fingers into the wrist, the toes into the shank, and keep
    # both clavicles. All 15 matrices are calculated in the bike's frame.
    weights = [*w[:4], w[4:8].sum(0)]
    for arm, leg in [(8, 56), (32, 60)]:
        weights.extend([w[arm], w[arm+1], w[arm+2:arm+24].sum(0),
                        w[leg], w[leg+1:leg+4].sum(0)])
    weights = np.array(weights).T
    origin = g['template_joint_positions'][0]
    template = g['template_vertex_positions'] - origin
    # Cut at the base of the head and inside the shoe uppers.
    valid = skin & (template[:, 1] < .580) & (template[:, 1] > -.841)
    hand = w[11:32].sum(0) + w[35:56].sum(0)
    faces = g['triangles']
    faces = faces[valid[faces].all(1)]
    end = hand[faces].max(1) > .566
    data['ride.count'] = np.array([3 * np.count_nonzero(~end)], dtype='<u4')
    idx, indices = np.unique(np.r_[faces[~end],faces[end]].ravel(),return_inverse=True)
    indices = indices.reshape(-1,3)
    data['kit.tri'] = indices.astype('<u2')
    weight = weights[idx]
    joint_id = np.argsort(-weight,axis=1,kind='stable')[:,:4]
    top = np.take_along_axis(weight,joint_id,axis=1)
    top /= top.sum(1,keepdims=True)
    raw = np.rint(top * 255).astype(np.int32)
    raw[:,0] += 255 - raw.sum(1)
    data['kit.bone'] = joint_id.astype('u1')
    data['kit.weight'] = raw.astype('u1')
    arm = weights[:,[6,7,11,12]].sum(1)
    armhole = weights[:,[5,10]].sum(1)
    legs = weights[:,[8,9,13,14]].sum(1)
    data['kit.zones'] = np.rint(np.stack([arm,armhole,legs,hand],axis=1)[idx]*255).astype('u1')
    print(len(idx),'body vertices',indices.shape[0],'triangles',flush=True)
    for female in [False,True]:
        name = 'female' if female else 'male'
        v,joints,_ = athlete(g, female)
        origin = joints['hips']
        v = (v-origin)*[-1,1,-1]
        x,y,z = v.T.copy()
        wc = np.clip(1 - arm,0,1)
        ax = np.abs(x)
        # Fit a supportive, lined chest panel. Widen the upper back on
        # the masculine block and taper the waist of the feminine block.
        width = (-.103 if female else -.024)*bell(y,.195,.102)
        width += (.008 if female else -.09)*bell(y,-.06,.121)
        width += (-.034 if female else .027)*bell(y,.393,.091)
        v[:,0] += wc*x*width
        front = fade(.034,.112,-z)
        back = fade(.037,.097,z)
        cup = bell(y,.353,.079)*bell(ax,.067,.067)
        # Smooth double knit at the front, gentle relief across the
        # shoulder blades, and an unbroken arc from the sacrum to the thigh.
        v[:,2] -= front*cup*(.027 if female else .009)*wc
        v[:,1] -= fade(.025,.167,ax)*bell(y,.532,.064)*(.021 if female else .014)
        v[:,2] += front*bell(y,.338,.035)*bell(ax,.085,.05)*.004*wc
        v[:,2] += front*bell(y,.192,.105)*(.017 if female else .012)*wc
        v[:,2] -= back*bell(ax,0,.022)*bell(y,.262,.183)*wc*.004
        v[:,2] += back*bell(y,.412,.103)*bell(ax,.091,.061)*wc*.008
        v[:,2] += back*bell(y,-.052,.095)*bell(ax,.083,.075)*(.016 if female else .002)*wc
        # Shallow muscle planes. Preserve the bony landmarks of the PCA
        # fit as the volume changes. Distances here are in metres.
        trunk = bell(y,.192,.085)*wc
        oblique = bell(ax,.063+.126*(y-.151),.019)
        core = bell(ax,.029,.023)-.19*bell(ax,0,.011)
        v[:,2] -= front*trunk*(core*.0034-oblique*.0026)
        v[:,2] += front*bell(y,.161,.014)*bell(ax,0,.007)*.0031
        collar = .472+.03*fade(.009,.155,ax)
        clavicle = bell(y,collar,.0105)*bell(ax,.068,.065)
        v[:,2] -= fade(.006,.059,-z)*wc*clavicle*.0051
        v[:,2] += fade(.011,.057,-z)*bell(y,.48,.011)*bell(ax,0,.018)*.0031
        v[:,2] += back*bell(y,.198,.092)*bell(ax,.042,.026)*.003*wc
        # Keep a continuous dark insert through the curved front and
        # centre seams of the shorts.
        seat = bell(y,-.067,.095)*bell(ax,.003,.034)
        v[:,2] += front*seat*.008 + back*seat*.006
        # Neck opening closes within the lower rings of the separate Head.
        neck = fade(.526,.572,y)*fade(.111,.061,ax)
        norm = np.sqrt((x/(.048 if female else .055))**2+((z+.006)/.047)**2)
        taper = (1-.24*fade(.56,.579,y))/np.maximum(.05,norm)
        v[:,0] += neck*(x*taper-v[:,0])
        v[:,2] += neck*((z+.006)*taper-.013-v[:,2])
        # Lateral and longitudinal texture coordinates on left/right
        # sleeves match even though the elbows articulate independently.
        stations = np.zeros(len(v))
        # Four continuous fields in material coordinates. Projection onto
        # each long bone keeps changes clear of joint centres and cuffs.
        action = np.zeros((len(v),4))
        binds=[]
        for side in ['right','left']:
            root,elbow,wrist,hip,knee,ankle = [(joints[side+'_'+k]-origin)*[-1,1,-1]
                                              for k in ['arm','elbow','hand','leg','knee','foot']]
            # Let the fingers relax towards the palm. Work in the hand
            # frame to retain the separate original knuckles and nails.
            finger = unit(wrist-elbow)
            lateral = unit(np.cross(finger,[0,0,1]))
            palm = unit(np.cross(finger,lateral))
            d = (v-wrist)@finger
            tips = fade(.049,.168,d)*hand*(root[0]*x>0)
            handSide = np.sign(root[0])
            # The relaxed wrist turns outwards. The four fingers share
            # a broad arc with a progressively tighter little finger.
            rel = v-wrist
            cross = rel@lateral
            flat = rel@palm
            twist = handSide*.435*fade(-.033,.07,d)*hand*(root[0]*x>0)
            v += ((np.cos(twist)-1)*cross - np.sin(twist)*flat)[:,None]*lateral
            v += ((np.cos(twist)-1)*flat + np.sin(twist)*cross)[:,None]*palm
            curl = .038+.009*np.clip(flat/.039,-1,1)
            v += (handSide*curl[:,None]*lateral+.004*palm-.022*finger)*tips[:,None]
            binds.extend([root,elbow,wrist,hip,knee,ankle])
            use=x*root[0]>0
            upper=(v-root)@unit(elbow-root)
            lower=(v-elbow)@unit(wrist-elbow)+np.linalg.norm(root-elbow)
            stations[use]=(upper*(1-fade(.208,.301,upper))+lower*fade(.208,.301,upper))[use]
            # Shoulder cap and upper arm, then the forearm flexor mass.
            action[:,3] += arm*use*(
                .81*bell(upper,.05,.064)+.66*bell(upper,.151,.056)+.65*bell(lower,.333,.066))
            # Round off the shoulder, keep forearms lean, give each thigh
            # its own silhouette through the middle of the pedal stroke.
            for a,b,extent,strength,src in [
                (root,elbow,.5,-.052 if female else .052,arm),
                (elbow,wrist,.36,-.064 if female else .004,arm),
                (hip,knee,.5,-.026 if female else .047,legs),
                (knee,ankle,.32,-.042 if female else .025,legs)]:
                t=((v-a)@(b-a))/np.dot(b-a,b-a)
                local=v-a-t[:,None]*(b-a)
                pulse=bell(t,extent,.34)*strength*src*use
                v+=pulse[:,None]*local
                q = local[:,0]*np.sign(root[0])
                if a is knee:
                    heads=bell(q,.016,.029)*bell(t,.334,.179)+.92*bell(q,-.019,.026)*bell(t,.253,.172)
                    action[:,2]+=heads*fade(-.009,.038,local[:,2])*src*use
                    # Keep a bony front edge to the shin, fuller calf heads
                    # and a small hollow on either side of the Achilles.
                    v[:,2] += .0041*action[:,2]*use
                    v[:,2] -= .0026*bell(t,.46,.32)*bell(q,-.011,.016)*fade(.008,.029,-local[:,2])*src*use
                    v[:,0] -= handSide*.003*bell(t,.757,.14)*fade(.014,.032,np.abs(q))*np.sign(q)*src*use
                if a is hip:
                    anterior=fade(.006,.058,-local[:,2])
                    posterior=fade(.007,.054,local[:,2])
                    vasti=bell(q,.034,.042)*bell(t,.447,.292)+bell(q,-.032,.034)*bell(t,.69,.142)
                    rectus=.57*bell(q,-.001,.026)*bell(t,.408,.248)
                    action[:,0]+=(.802*vasti+rectus)*src*use*anterior
                    action[:,1]+=(.86*bell(t,.494,.231)+.54*bell(t,.003,.199))*src*use*posterior
                    # Preserve the patella as the soft tissue above it changes.
                    v[:,2] -= .0048*bell(t,.984,.072)*bell(q,0,.034)*anterior*src*use
                    ridge = bell(q,-.032,.041)*bell(t,.68,.19)+bell(q,.025,.03)*bell(t,.47,.22)
                    v[:,2] -= ridge*src*use*fade(.026,.072,-local[:,2])*.006
                    v[:,0] += np.sign(root[0])*bell(t,.54,.24)*fade(.03,.073,q)*use*src*.006
        key=name+'.'
        xyz=v[idx]
        neckline(data,key,xyz,indices,female)
        assert np.abs(xyz).max()<1.
        data[key+'surface'] = np.rint(xyz*32000).astype('<i2')
        data[key+'bind'] = np.array(binds,dtype='<f4')
        data[key+'sleeve'] = np.rint(stations[idx]*32000).astype('<i2')
        data[key+'action'] = np.rint(np.clip(action[idx],0,1)*255).astype('u1')
        data[key+'shade'] = occlusion(xyz,indices)
        print(name,'prepared',flush=True)

if __name__=='__main__':
    data={}
    sew(data)
    write_arrays(OUT/'surface.bin',data)
