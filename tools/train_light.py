"""Fit the small two-scale transfer function used by the WebGL2 indirect pass.

Only NumPy and the output of tools/light-samples.mjs are required. The 224
tap reference is a dense screen-space integral, not a ray-traced ground truth.
No player camera, reference films, online services or third-party weights.
"""
import argparse
from hashlib import sha256
import json
import os
import re
from pathlib import Path
for var in ("OPENBLAS_NUM_THREADS", "VECLIB_MAXIMUM_THREADS", "MKL_NUM_THREADS"):
    os.environ[var] = "1"
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
SIZE = (16, 16, 12, 4)
SCALE = np.array([1., 4., 4., 4.], dtype='f')
ALPHA = np.float32(.12)


def load(path):
    entries = json.loads((path/"frames.json").read_text())
    digest = sha256()
    train, test = [], []
    for f in entries:
        content = (path/f["name"]).read_bytes()
        digest.update(content)
        a = np.frombuffer(content, np.uint8).reshape((f["rows"], 24))
        if not len(a) or a.max() < 100:
            raise ValueError(f["name"])
        (test if f["holdout"] else train).append((f['name'], a.astype('f')/255))
    return train, test, digest.hexdigest()


def run(x, weights):
    states = [x]
    for j in range(0, len(weights), 2):
        y = states[-1] @ weights[j]+weights[j+1]
        states.append(np.maximum(y, ALPHA*y) if j+2 < len(weights) else y)
    return states


def train(d, epochs):
    rng = np.random.default_rng(173371)
    weights = []
    for n, m in zip(SIZE, SIZE[1:]):
        limit = np.sqrt(5./(m+n))
        weights += [rng.uniform(-limit, limit, (n,m)).astype('f'), np.zeros(m,'f')]
    first, second = ([np.zeros_like(w) for w in weights] for _ in range(2))
    t = 0
    # Sample all surfaces, with a modest extra representation of contacts.
    contacts = np.nonzero(d[:,20] > .09)[0]
    idx = np.concatenate((np.arange(len(d)), contacts))
    for epoch in range(epochs):
        rng.shuffle(idx)
        lr = .000075 + .00148*(1+np.cos(np.pi*epoch/epochs))
        err = []
        for start in range(0, len(idx), 2048):
            batch = d[idx[start:start+2048]]
            x, target = batch[:,:16], batch[:,20:]*SCALE
            states = run(x, weights)
            diff = states[-1]-target
            err.append((diff[:,0]**2).mean())
            # A transition to a linear penalty reduces the effect of a
            # punctual reflection that only one of the two kernels hits.
            grad = diff/(1+abs(diff)*8)/len(x)
            # Emphasize the many near-planar samples where neither ring
            # reports appreciable occlusion. Limit faint false shadows.
            grad[:,0] *= 1 + 17*(target[:,0]<.003)*(x[:,4]+x[:,8]<.162)
            t += 1
            for layer in reversed(range(0, len(weights), 2)):
                h = states[layer//2]
                dw = h.T @ grad
                db = grad.sum(axis=0)
                if layer > 0:
                    grad = (grad @ weights[layer].T) * np.where(h>0, np.float32(1), ALPHA)
                for i, g in ((layer,dw), (layer+1,db)):
                    first[i] += .1*(g-first[i])
                    second[i] += .001*(g*g-second[i])
                    c = np.sqrt(1-.999**t)/(1-.9**t)
                    weights[i] -= (c*lr)*first[i]/(np.sqrt(second[i])+1.e-8)
        if epoch % 4 == 0 or epoch == epochs-1:
            print('%2d   train AO RMSE  %.6f' % (epoch+1,np.sqrt(np.mean(err))),flush=True)
    weights[-2] /= SCALE
    weights[-1] /= SCALE
    return weights


def glsl(weights, surface=False):
    # NumPy multiplies a row by W. GLSL multiplies W transpose by a
    # column. Its column-major constructor takes each row of W in turn.
    # Flatten the blocks in C order. Quantize constants before
    # evaluation so the numbers in the report describe the emitted weights.
    def fmt(x):
        s = ('%.7f' % x).rstrip('0')
        return '0.' if s == '-0.' else s
    def vec(y):
        return 'vec4('+','.join(map(fmt,y))+')'
    out = ['// Generated with tools/train_light.py. MIT. No external model.',
           'export const relightMLP=`',
           'vec4 inferLight(LocalLight f){']
    names = ['f.a','f.b','f.c','f.d']
    if surface:
        out = ['// Generated with tools/train_surface.py. MIT. No external model.',
               'export const surfaceMLP=`','vec4 inferKernel(Field v){']
        names = ['v.crossY','v.diagonalY','v.depth','v.space','v.time']
    for l in range(0,len(weights),2):
        w,b = weights[l:l+2]
        new = []
        for j in range(0,len(b),4):
            v = 'h%d%d' % (l//2, j//4)
            out.append('  vec4 '+v+'='+vec(b[j:j+4]))
            for i,n in enumerate(names):
                a = w[i*4:i*4+4,j:j+4]
                out.append('    +mat4('+','.join(fmt(x) for x in a.ravel())+')*'+n)
            out[-1] += ';'
            if l+2 < len(weights):
                out.append('  '+v+'=max(.12*'+v+','+v+');')
            new.append(v)
        names = new
    if surface:
        out += ['  vec4 k=exp(clamp('+names[0]+',-14.,3.));',
                '  return k/(1.+dot(k,vec4(1.)));','}','`','']
    else:
        out += ['  return (f.b.x+f.c.x>0.)?clamp('+names[0]+',0.,1.):vec4(0.);','}','`','']
    return '\n'.join(out)


def evaluate(data, weights):
    d = np.concatenate([f for _,f in data])
    approx = np.clip(run(d[:,:16],weights)[-1], 0, 1)
    approx[d[:,4]+d[:,8]==0]=0
    y = d[:,20:]
    def score(est):
        diff = np.abs(est-y)
        return dict(ao_mae=float(diff[:,0].mean()),
                    ao_rmse=float(np.sqrt(np.mean(diff[:,0]**2))),
                    ao_p95=float(np.quantile(diff[:,0],.95)),
                    bounce_rmse=float(np.sqrt(np.mean(diff[:,1:]**2))),
                    flat_ao=float(est[y[:,0]<.003,0].mean()))
    return dict(rows=len(d),sparse=score(d[:,16:20]),network=score(approx))


def published(path,size=SIZE):
    """Read the actual column-major matrices from the committed shader."""
    src = path.read_text()
    lines = src.splitlines()
    weights = []
    for k, (n, m) in enumerate(zip(size, size[1:])):
        w = np.zeros((n, m), dtype='f')
        b = np.zeros(m, dtype='f')
        for j in range(0, m, 4):
            first = next(p for p,line in enumerate(lines)
                         if line.startswith('  vec4 h'+str(k)+str(j//4)+'=vec4('))
            def read(line):
                return np.fromstring(re.search(r'\(([^()]+)\)',line).group(1), sep=',', dtype='f')
            b[j:j+4] = read(lines[first])
            for i in range(0, n, 4):
                w[i:i+4,j:j+4] = read(lines[first+1+i//4]).reshape(4,4)
        weights.extend((w,b))
    return weights


def main():
    p = argparse.ArgumentParser()
    p.add_argument('samples',type=Path)
    p.add_argument('--out',type=Path,default=ROOT/'src'/'relightWeights.js')
    p.add_argument('--report',type=Path,required=True)
    p.add_argument('--epochs',type=int,default=94)
    p.add_argument('--evaluate',action='store_true')
    args=p.parse_args()
    training, test, digest = load(args.samples)
    if args.evaluate:
        w = published(args.out)
        result = dict(sample_sha256=digest,shader_sha256=sha256(args.out.read_bytes()).hexdigest(),
                      test=evaluate(test,w),frames={a:evaluate([(a,b)],w) for a,b in test})
        args.report.write_text(json.dumps(result,indent=2)+'\n')
        print(json.dumps(result['test'],indent=2))
        return
    d = np.concatenate([a for _,a in training])
    w = [np.round(v,7) for v in train(d,args.epochs)]
    source = glsl(w)
    args.out.write_text(source)
    result=dict(architecture=SIZE,parameters=sum(v.size for v in w),
                sample_sha256=digest,shader_sha256=sha256(source.encode()).hexdigest(),
                train=dict(frames=len(training),rows=len(d),epochs=args.epochs),
                holdout=evaluate(test,w),frames={a:evaluate([(a,b)],w) for a,b in test})
    args.report.write_text(json.dumps(result,indent=2)+'\n')
    print(json.dumps(result['holdout'],indent=2))


if __name__ == '__main__':
    main()
