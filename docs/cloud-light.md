# Learned light transport for the sunset flight

Pelagic learns one quantity offline. At a point in the sunset cloud volume, it predicts how much sunlight reaches the rider after two to twelve scattering events. The browser still integrates density and transmission along the view ray. It adds direct sunlight, sky colour and the sharp silver rim separately. Daytime cumulus and the powder-course stratus have their own shading.

Charles Grassi's [cloud rendering experiment](https://charlesgrassi.dev/blog/neural-volumetric-clouds/) inspired the separation of expensive reference transport and inexpensive inference. The [original post](https://x.com/charles_grassi/status/2117186273513287833) links to the article. Pelagic generates its own simulation data, fits its own network and uses its own shaders. Training uses no external weights, video, screenshots, artist assets or online service.

## Rebuild

Run from the project root. Playing or building the game uses the checked-in files and does not require the training dependencies.

Reproduction requires a C++17 compiler, Python 3.10 or later and NumPy. The run documented below used Apple Clang 21, Python 3.12.16 and NumPy 2.5.5. The optional `CXX` environment variable selects the compiler.

```sh
python3 -m venv .cloud-env
.cloud-env/bin/python -m pip install numpy
work="$(mktemp -d)"
.cloud-env/bin/python tools/train_cloud.py --work "$work" --output "$work/generated"
cmp "$work/generated/sunScatter.bin" src/sunScatter.bin
cmp "$work/generated/sunScatter.js" src/sunScatter.js
cat "$work/metrics.json"
```

The script reads `public/art/air.bin` and builds two further volumes inside the work directory. The supplied command preserves the runtime assets. A deliberate model update can omit `--output` to write both generated files to `src`. Keep `sunScatter.js` and `sunScatter.bin` together. Vite inlines the binary into the JavaScript build.

To regenerate the original 128³ volume independently and compare it with the shipped asset, use the following commands in the same shell.

```sh
c++ -std=c++17 -O3 -pthread tools/atmosphere.cpp -o "$work/makefield"
"$work/makefield" "$work/reference.bin"
cmp "$work/reference.bin" public/art/air.bin
```

The same toolchain reproduced the volume, lookup table, shader coefficients and evaluation JSON byte for byte. Differences in floating-point math, compiler settings and BLAS libraries can change low-order bits on other systems.

## Model and training distribution

* `tools/cloud_transport.cpp` reconstructs density from the signed-distance field. A backward random walk uses delta tracking and a Henyey–Greenstein phase function with anisotropy 0.66, single-scattering albedo 0.987 and extinction 0.244 per occupied voxel. A separately integrated sun beam estimates the contribution at each collision. Free flights stop at two horizontal tiles. A pair of independent half estimates provides a check on Monte Carlo noise.
* 72% of the draws concentrate on the near-surface band. The rest sample a wider range of depths. The sun-angle coordinate emphasises forward scattering. Each target averages over view azimuth about the sun axis.
* The two training volumes contribute 131,072 rows each and 320 paths per row. A third volume contributes 16,384 evaluation rows and 1,280 paths per row. This totals 104,857,600 simulated paths. The volumes share the authored corridor and construction rules. Their stochastic cloud features and path streams have different seeds.
* `tools/train_cloud.py` uses NumPy and Adam to fit eight features to three latent coordinates. Each of two probes supplies solar transmission, sky access, signed distance and vertical transmission. The second probe lies twenty voxels toward the sun. The view angle bypasses this projection. The remaining dense layers have widths 24, 16 and 1 with a positive softplus output.
* The browser evaluates the first 27 learned coefficients. The remaining layers are sampled from an 18³ RGBA8 texture containing 23,328 bytes. The channels store square-root encoded energy at four angular knots. Interpolation occurs in texture space and then across those knots before squaring. The scalar prediction is tinted and exposed in the existing lighting model. A sun-facing erosion sample adds local relief above the lowest quality level.

## Evaluation

The following measurements apply to the isolated scalar scattering estimate in the simulator's light units. The linear reference uses the same inputs. The legacy reference fits a scale and offset on the training data to map the original mist and skylight terms to the target units. All scores below use the held-out volume.

| Estimator | RMSE | MAE | Signed bias | Residual variance | R² |
| --- | ---: | ---: | ---: | ---: | ---: |
| Calibrated legacy terms | 0.23549 | 0.12742 | +0.00336 | 0.05544 | 0.5637 |
| Linear regression | 0.21129 | 0.12305 | +0.01242 | 0.04449 | 0.6488 |
| Full network | 0.09849 | 0.05522 | +0.00124 | 0.00970 | 0.9237 |
| Runtime table and projection | 0.10062 | 0.05673 | +0.00138 | 0.01012 | 0.9204 |

The target mean is 0.26584 and standard deviation is 0.35653. The estimated standard deviation of the reference noise is 0.02966. At the near-surface band with absolute signed distance below 0.005, R² is 0.9120. The most directly backlit bin, where the cosine exceeds 0.97, has the largest absolute error, with RMSE 0.16439 and signed bias −0.01285.

The model estimates a finite number of scattering orders in the base volume. Its measurement does not grade the entire rendered image. Wind deformation, runtime erosion, artistic colour mapping, camera movement and displays can all affect the result. A new cloud family, a different optical scale or a different principal light direction merits a new training and evaluation run.
