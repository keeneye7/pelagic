"""Rebuild Pelagic's sunset multiple-scattering model, offline.

Run python tools/train_cloud.py with Python 3.10+, NumPy and a C++17 compiler.
No external training data, weights, images or network calls are used. Only a
27-coefficient neural projection and a small RGBA8 table ship with the game.
"""
import argparse
import json
import os
from pathlib import Path
import subprocess
import tempfile

# Avoid a separate BLAS thread pool for each small matrix multiplication.
for var in ("OPENBLAS_NUM_THREADS", "VECLIB_MAXIMUM_THREADS", "MKL_NUM_THREADS"):
    os.environ[var] = "1"
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
# The first hidden layer learns three texture coordinates from two local
# probes. Remaining layers are distilled to a 3D texture at four sun angles.
TABLE = (18, 18, 18)
ENERGY = 4.

def build(work):
    compiler = os.environ.get("CXX", "c++")
    trace, bake = work / "trace", work / "makefield"
    for name, exe in [("cloud_transport", trace), ("atmosphere", bake)]:
        subprocess.run([compiler, "-std=c++17", "-O3", "-pthread",
                        ROOT / "tools" / (name + ".cpp"), "-o", exe], check=True)
    # Preserve the production volume. Regenerate additional shapes in a
    # temporary location. The holdout seed never participates in training.
    for filename, shape_seed, rows, ray_count, sample_seed in [
        ("base", None, 131072, 160, 1745257),
        ("extra", 873119301, 131072, 160, 4590751),
        ("holdout", 2681647529, 16384, 640, 1207541),
    ]:
        volume = ROOT / "public/art/air.bin"
        if shape_seed is not None:
            volume = work / (filename + ".bin")
            subprocess.run([bake, volume, str(shape_seed)], check=True)
        subprocess.run([trace, volume, work / (filename + ".f32"),
                        str(rows), str(ray_count), str(sample_seed)], check=True)


def coords(rows):
    features = np.sqrt(np.clip(rows[:, [0, 1, 2, 7, 8, 9, 10, 11]], 0, 1))
    features[:, [2, 6]] = np.clip(.61 + rows[:, [2, 10]]*12., 0, 1)
    angle = 1 - np.sqrt(np.maximum(0, .5 - .5*rows[:, 3]))
    return np.column_stack([features, angle])


def project(x, projector):
    w, b = projector
    # Compress eight features to three normalised coordinates. The angular
    # input bypasses this layer to keep the forward lobe well sampled.
    encoded = np.tanh((2*x[:, :-1] - 1) @ w + b)
    return np.column_stack([encoded*.5 + .5, x[:, -1]])

def affine(rng, inputs, outputs):
    # Xavier initialisation.
    scale = np.sqrt(6 / (inputs + outputs))
    w = rng.uniform(-scale, scale, size=(inputs, outputs)).astype(np.float32)
    return w, np.zeros(outputs, dtype=w.dtype)


def forward(x, params):
    w, b, v, c, u, d = params
    h = np.tanh((x*2 - 1) @ w + b)
    k = np.tanh(h @ v + c)
    raw = k @ u + d
    return np.logaddexp(0, raw).ravel(), h, k, raw


def fit(x, target, epochs=58):
    rng = np.random.default_rng(1941)
    projector = affine(rng, 8, 3)
    # Start with the two solar transmittances and local sky visibility.
    projector[0].fill(0)
    projector[0][[0, 1, 4], [0, 1, 2]] = 1
    params = (*affine(rng, 4, 24), *affine(rng, 24, 16), *affine(rng, 16, 1))
    weights = (*projector, *params)
    first = [np.zeros_like(w) for w in weights]
    second = [np.zeros_like(w) for w in weights]
    step = 0
    for epoch in range(epochs):
        order = rng.permutation(len(x))
        lr = .00016 + .00223*(1 + np.cos(np.pi*epoch/epochs))
        for start in range(0, len(x), 1024):
            step += 1
            idx = order[start:start + 1024]
            batch = x[idx]
            a = project(batch, projector)
            y, h, k, raw = forward(a, params)
            # Mean square loss, softplus output and tanh hidden layers.
            err = (y - target[idx])[:, None] / len(idx)
            dz = err / (1 + np.exp(-raw))
            dk = (dz @ params[4].T) * (1 - k*k)
            dh = (dk @ params[2].T) * (1 - h*h)
            da = (dh @ params[0].T)[:, :3] * (1 - (2*a[:, :3] - 1)**2)
            grads = ((2*batch[:, :-1] - 1).T @ da, da.sum(axis=0),
                     (2*a-1).T @ dh, dh.sum(axis=0), h.T @ dk, dk.sum(axis=0),
                     k.T @ dz, dz.sum(axis=0))
            # Adam with a cosine learning-rate schedule.
            eta = lr * np.sqrt(1 - .999**step) / (1 - .9**step)
            for g, var, m, n in zip(grads, weights, first, second):
                m *= .90
                m += .10*g
                n *= .999
                n += .001*g*g
                var -= eta*m/(np.sqrt(n)+1e-8)
    return projector, params


def table(params):
    axes = [np.linspace(0, 1, n, dtype=np.float32) for n in (*TABLE, 4)]
    grid = np.stack(np.meshgrid(*axes, indexing="ij"), axis=-1)
    values = forward(grid.reshape(-1, 4), params)[0].reshape(grid.shape[:-1])
    return np.rint(255*np.sqrt(np.clip(values / ENERGY, 0, 1))).astype(np.uint8)


def sample(data, x):
    # Match the GPU trilinear sampler, interpolation between angular knots,
    # and decoding of the square-root-encoded energy.
    q = np.clip(x, 0, 1) * (np.array(data.shape)[None, :] - 1)
    lo = np.minimum(q.astype(int), np.array(data.shape)[None, :] - 2)
    fract = q - lo
    y = np.zeros(len(x))
    for offset in np.ndindex(2, 2, 2, 2):
        index = tuple((lo + offset).T)
        weight = np.prod(np.where(offset, fract, 1 - fract), axis=1)
        y += data[index]*weight
    return ENERGY * (y/255)**2


def legacy(rows):
    # A diagnostic only. The legacy visual mist and skylight terms are in
    # art-directed units, so fit a scale and offset on the training volume.
    a, b, _, cosine = rows[:, :4].T
    broad = np.maximum(0, cosine)**8
    y = a**.6 * (.052+.138*broad) + b*.148*(.24+.78*broad)
    return np.column_stack([np.ones(len(a)), y])


def evaluate(train, test, projector, params, data):
    x, q = coords(train), coords(test)
    target, truth = train[:, 4:6].mean(axis=1), test[:, 4:6].mean(axis=1)
    # For two independent half estimates the squared half-difference is an
    # unbiased estimate of the measurement variance of their average.
    variance = np.mean(((test[:, 4]-test[:, 5])*.5)**2)
    result = dict(train_rows=len(train), validation_rows=len(test),
                  target_mean=float(np.mean(truth)), target_std=float(np.std(truth)),
                  mc_noise_std=float(np.sqrt(variance)))

    def metrics(y, select=slice(None)):
        err = (y-truth)[select]
        return dict(n=len(err), mae=float(np.mean(abs(err))),
                    rmse=float(np.sqrt(np.mean(err**2))), bias=float(np.mean(err)),
                    residual_variance=float(np.var(err)),
                    r2=float(1-np.mean(err**2)/np.var(truth[select])))

    def least_squares(a, b):
        return np.maximum(0, b @ np.linalg.lstsq(a, target, rcond=None)[0])

    result["legacy_affine"] = metrics(least_squares(legacy(train), legacy(test)))
    result["linear"] = metrics(least_squares(
        np.column_stack([np.ones(len(x)), x]), np.column_stack([np.ones(len(q)), q])))
    encoded = project(q, projector)
    neural = forward(encoded, params)[0]
    y = sample(data, encoded)
    result["network"] = metrics(neural)
    result["table"] = metrics(y)
    result["table_bytes"] = data.size
    result["table_vs_network_rmse"] = float(np.sqrt(np.mean((y-neural)**2)))
    result["edge"] = metrics(y, abs(test[:, 2]) < .005)
    edges = [-1., 0., .50, .85, .97, 1.00001]
    result["cosine_bins"] = {
        f"{a:g} to {min(b,1.):g}": metrics(y, (test[:, 3] >= a) & (test[:, 3] < b))
        for a, b in zip(edges, edges[1:])}
    return result

def export(directory, projector, data):
    w, b = projector
    def vec(x):
        return "vec%d(" % len(x) + ",".join(f"{v:.9f}" for v in x) + ")"
    output = directory / "sunScatter.bin"
    # WebGL stores the x axis contiguously, followed by rows then slices.
    output.write_bytes(data.transpose(2, 1, 0, 3).tobytes())
    source = [
        "// Generated by tools/train_cloud.py. Do not edit by hand.",
        "import encoded from './sunScatter.bin?url&inline'",
        "export const lutSize=" + json.dumps(list(TABLE)),
        "export const lutGain=" + str(ENERGY),
        "export const lutBytes=()=>Uint8Array.from(atob(encoded.slice(encoded.indexOf(',')+1)),c=>c.charCodeAt(0))",
        "export const projectionGLSL=`",
        "vec3 encodeCloud(vec4 here,vec4 forwardProbe){",
        "  vec3 z=" + vec(b) + ";",
    ]
    for k, axis in enumerate("xyz"):
        source.append(f"  z.{axis}+=dot(here,{vec(w[:4, k])})+dot(forwardProbe,{vec(w[4:, k])});")
    source += ["  return .5+.5*tanh(z);", "}", "`", ""]
    (directory / "sunScatter.js").write_text("\n".join(source), encoding="utf-8")


def train(work, output):
    def rows(name):
        return np.fromfile(work / (name + ".f32"), dtype=np.float32).reshape(-1, 12)
    train_rows = np.vstack((rows("base"), rows("extra")))
    projector, params = fit(coords(train_rows), train_rows[:, 4:6].mean(axis=1))
    data = table(params)
    export(output, projector, data)
    np.savez(work / "weights.npz", *projector, *params)
    result = evaluate(train_rows, rows("holdout"), projector, params, data)
    report = json.dumps(result, indent=2)
    (work / "metrics.json").write_text(report + "\n", encoding="utf-8")
    print(report)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--work", type=Path, help="Keep generated datasets and metrics here")
    parser.add_argument("--output", type=Path, default=ROOT / "src",
                        help="Where to save sunScatter.bin and sunScatter.js")
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        work = (args.work or Path(tmp)).resolve()
        work.mkdir(parents=True, exist_ok=True)
        build(work)
        train(work, args.output)
