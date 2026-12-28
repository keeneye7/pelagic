"""Fit a convex HDR reconstruction kernel from Pelagic's own renderer.

The network can only select radiance measured within the 3x3 footprint and
the clipped previous sample. No external imagery, weights or API calls.
"""
from train_light import np, run, ALPHA, ROOT, Path, sha256, json, argparse, glsl, published

SIZE = (20, 28, 24, 4)


def load(path):
    groups = ([], [])
    desc = json.loads((path / 'frames.json').read_text())
    digest = sha256()
    for f in desc:
        raw = (path / f['name']).read_bytes()
        digest.update(raw)
        x = np.frombuffer(raw, '<f2').astype('f').reshape((f['rows'], 28))
        if not np.all(np.isfinite(x)) or not np.all(x[:, 27] == 1):
            raise ValueError(f['name'])
        groups[int(f['holdout'])].append((f['name'],x))
    return *groups, digest.hexdigest()


def tone(x):
    x = np.maximum(x, 0)
    return np.sqrt(x/(1+x))


def response(d, logits):
    # The centre's logit is always zero. Keep every mixture a convex sum.
    k = np.exp(np.clip(logits, -14, 3))
    k /= 1+k.sum(1, keepdims=True)
    offsets = d[:,20:24]
    correction = (offsets*k).sum(1)
    return k, correction


def score(d, weights):
    x = d[:,:20]
    raw, goal = d[:,24], tone(d[:,25])
    k, offset = response(d,run(x,weights)[-1])
    diff = np.abs(tone(raw+offset)-goal)
    baseline = np.abs(tone(raw)-goal)
    def rms(v):
        return float(np.sqrt((v*v).mean()))
    # Edges with an appreciable depth discontinuity are reported separately.
    edges = np.max(np.abs(d[:,8:12]),axis=1)>.82
    return dict(rows=len(d), raw_rmse=rms(baseline), kernel_rmse=rms(diff),
                raw_mae=float(baseline.mean()), kernel_mae=float(diff.mean()),
                edge_rows=int(edges.sum()),raw_edge_rmse=rms(baseline[edges]),
                kernel_edge_rmse=rms(diff[edges]),mean_weights=k.mean(0).tolist(),
                worse_by_005=int((diff-baseline>.05).sum()), better_by_005=int((baseline-diff>.05).sum()))


def train(data, epochs, valid):
    rng = np.random.default_rng(157123)
    weights = []
    for n, m in zip(SIZE,SIZE[1:]):
        limit = np.sqrt(5./(m+n))
        weights.extend([rng.uniform(-limit,limit,(n,m)).astype('f'),np.zeros(m,'f')])
    weights[-1][:] = (-2.,-2.,-2.75,-1.2)
    mom, vel = ([np.zeros_like(w) for w in weights] for _ in range(2))
    # Uniform 2D sampling in each image, then spend more training steps
    # on the useful (non-constant) samples, independent of the target.
    selected = np.nonzero((data[:,14]>.014)|(np.arange(len(data))%8==1))[0]
    t = 0
    for epoch in range(epochs):
        rng.shuffle(selected)
        rate = .000095+.00199*(1+np.cos(np.pi*epoch/epochs))
        for start in range(0,len(selected),3072):
            batch = data[selected[start:start+3072]]
            states = run(batch[:,:20],weights)
            k, delta = response(batch,states[-1])
            pred = np.maximum(batch[:,24]+delta,.00004)
            residual = tone(pred)-tone(batch[:,25])
            grad = .5*residual/(np.sqrt(pred)*(1+pred)**1.5)
            # Make a reference silhouette more expensive to erase than a
            # near-flat region. The teacher supplies this weight only during fit.
            around = batch[:,24]+.25*(batch[:,20]+batch[:,21]+2*batch[:,22])
            prominence = np.abs(tone(batch[:,25])-tone(around))
            salience = 1+1.4*np.clip((prominence-.008)/.121,0,1)
            grad *= salience
            # A small quadratic term keeps large misses in the fit. A
            # Charbonnier term also penalises small tone errors that
            # otherwise wash out railings and distant windows.
            grad *= (.061+9.8/np.sqrt(1+(residual/.0013)**2))/len(pred)
            # d mean(L) / d logit_i with the current sample as origin.
            g = (batch[:,20:24]-delta[:,None])*(grad[:,None]*k)
            g *= (states[-1]>-14)&(states[-1]<3)
            t += 1
            scale = rate*np.sqrt(1-.999**t)/(1-.9**t)
            for l in reversed(range(0,len(weights),2)):
                h=states[l//2]
                dw = h.T @ g
                db = g.sum(0)
                if l:
                    g = (g @ weights[l].T)*np.where(h>0, np.float32(1), ALPHA)
                for i,x in ((l,dw),(l+1,db)):
                    mom[i] += .1*(x-mom[i])
                    vel[i] += .001*(x*x-vel[i])
                    weights[i] -= scale*mom[i]/(np.sqrt(vel[i])+1.e-9)
        if epoch%5==0 or epoch==epochs-1:
            s=score(valid,weights)
            print('%2d   holdout %.6f   edges %.6f'%(
                epoch+1,s['kernel_rmse'],s['kernel_edge_rmse']),flush=True)
    return weights


def main():
    p=argparse.ArgumentParser()
    p.add_argument('samples',type=Path)
    p.add_argument('--out',type=Path,default=ROOT/'src'/'surfaceWeights.js')
    p.add_argument('--report',type=Path,required=True)
    p.add_argument('--epochs',type=int,default=81)
    p.add_argument('--evaluate',action='store_true')
    args=p.parse_args()
    training, validation, digest = load(args.samples)
    train_data, valid = (np.concatenate([x for _,x in group]) for group in (training,validation))
    if not args.evaluate:
        weights = [np.round(w,7) for w in train(train_data,args.epochs,valid)]
        args.out.write_text(glsl(weights, surface=True))
    w = published(args.out,SIZE)
    report = dict(architecture=SIZE,parameters=sum(v.size for v in w),
        sample_sha256=digest,shader_sha256=sha256(args.out.read_bytes()).hexdigest(),
        train=dict(frames=len(training),rows=len(train_data),epochs=None if args.evaluate else args.epochs),
        validation=score(valid,w),frames={name:score(x,w) for name,x in validation})
    args.report.write_text(json.dumps(report,indent=2,allow_nan=False)+'\n')
    print(json.dumps(report['validation'],indent=2))


if __name__=='__main__':
    main()
