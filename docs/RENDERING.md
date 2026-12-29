# Light, fine detail and motion in Pelagic Horizon

[Field notes](HORIZON.md) · [한국어](HORIZON.ko.md) · [Repeat the measurements](VERIFY-HORIZON.md)

A bridge is a good test of a moving camera. A railing slides across the skyline, the rider passes in and out of shade, and a reflection can move differently from the road underneath it. These three effects need different evidence. Horizon uses one small network for light transport, a second for combining existing samples, and explicit geometric tests for reflections.

Choose **High** or **Native** and toggle **Neural lighting & detail** in settings. Auto can lower the active level to keep up. At lower levels, on an 8-bit fallback target, or when switched off, the two learned passes are bypassed. The option also gates the extra wet-road ray. The switch alone cannot isolate the accuracy of one network.

## Snow, surf and Ravine

Open [the comparison](light-lab/index.html) from a local checkout or run `node tools/pack-light-lab.mjs` and open `releases/Light-Lab/Pelagic-Light-Lab.en.html`. The 25 images come from the Pelagic renderer. The game never imports these studies.

We checked the [twelve labels in the snow rally](https://x.com/JulienBrevalun/status/2137212620511817939) and followed [the waterfall clip](https://x.com/konstipaulus/status/2137244696971760101) to [Ravine’s source](https://github.com/diffusionstudio/procedural-webgpu-vegitation/tree/0aa45e9ddb3008472da2518be7f75d680aa9022c). The tests separate a material change from grading and camera motion. Start with compressed ice and the two foam patterns. Save the detailed waterfall for close views. Its difference covered 0.21% of a road frame and 4.13% of an inspection frame from a different location.

In three repeated 1280 × 720 surf trials, the combined surface and grade added 0.87–1.23 ms to median GPU time. Reusing existing samples for the foam saved 0.99–1.45 ms at the median compared with separate samples in a second, ungraded experiment. P95 did not consistently improve. These are fixed-camera WebGL 2 measurements on a Mac. We have no sustained iPad frame rate or thermal result for these variants.

[Detailed Korean report](LIGHTING-STUDY.ko.md) · [Source observations](LIGHTING-LOG.ko.md) · [Measurements](light-lab/measurements/) · [Repeat locally](../tools/repeat-lighting.mjs)

## Where NVIDIA DLSS 5 stands

No NVIDIA model, SDK, driver feature, frame generation or remote inference is in this build. The [public NVIDIA response of 9 November 2026](https://forums.developer.nvidia.com/t/official-dlss-5-neural-rendering-plugin-access-for-unreal-engine-5-8-2/382731/11) describes partner access. We found no generally available NR package for Mac WebGL 2 in the material checked through 28 December. Streamline lists [an NR feature](https://github.com/NVIDIA-RTX/Streamline/blob/v2.14.16/include/sl_core_types.h), but its [native rendering APIs](https://github.com/NVIDIA-RTX/Streamline/blob/v2.14.16/include/sl_device_wrappers.h#L12-L18) and [integration lifecycle](https://github.com/NVIDIA-RTX/Streamline/blob/v2.14.16/docs/ProgrammingGuide.md) do not provide a JavaScript entry point. The existence of an API in that list does not establish support for every plugin. [Shipping games](https://www.nvidia.com/en-us/geforce/news/where-winds-meet-dlss-5-3d-guided-neural-rendering-out-now/) and a publicly redistributable implementation are separate questions.

We checked [a Three.js WebGPU prototype](https://github.com/bhouston/three-dlss-nr) and [a custom browser](https://github.com/vibegameengine/megabrowser). Synthetic coefficients can exercise a graph but do not supply NVIDIA's trained model. A custom native host also changes what an ordinary browser user must install. The comparison informed the investigation. Both Pelagic networks below have independent architectures, training data and exported parameters.

A future native experiment would first need a documented, licensed NR integration and compatible hardware. Check the plugin's actual inputs, formats, model provenance, shutdown and redistribution terms for that release. Match the source camera and exposure before recording a comparison. Keep the bike computer, prompts and workout controls outside the image model. The local WebGL build remains usable on its own.

## Frame sequence

1. [Atmosphere](../src/atmosphere.js) renders HDR colour and depth with up to four multisamples per pixel. High targets at most about 2.31 million pixels, Native about 8.30 million. The device pixel ratio and viewport set the actual size. The surface resolve runs at this size. There is no claim of 4K output from a low-resolution image.
2. [Indirect lighting](../src/relight.js) uses half the width and half the height, rounded up. [Surface detail](../src/reconstruction.js) uses full size. Each alternates its own pair of RGBA16F targets. The two pairs account for roughly 39.6 MiB at 1920 × 1080 and 158 MiB at 3840 × 2160, before the base render, shadow maps and other targets. Disabling the switch skips execution. Reducing quality also shrinks the buffers.
3. [Aerial light](../src/airLight.js) samples the sun's shadow field 16 times along the camera ray. A sky probe lights reflective materials. Cloud integration, atmospheric loss and the exposure meter operate separately from the learned weights. Screen controls and numbers stay outside both networks.
4. The current view is mapped to the preceding view using projection, camera transform and the change of local origin. The subtraction happens in JavaScript double precision before upload. A camera cut, resize, disabled history or transition prevents reuse. On the first coherent frame the probe angles start to rotate. Disoccluded surfaces must still pass local depth and radiance checks.

### 528 parameters for indirect light

[The sampler](../src/irradiance.js) reconstructs a point from depth and selects the less discontinuous gradient on each axis for the normal. It probes eight directions at each of two distance scales and summarises the geometry and nearby colour in 16 inputs. A 16 → 16 → 12 → 4 multilayer perceptron predicts occlusion and three colour-return components. The hidden activation has negative slope 0.12. The final pass limits returned colour by occlusion and fades the contribution with distance. The previous estimate has a maximum reuse factor of 0.714, reduced by depth disagreement or rapid changes in illumination.

[Training](../tools/train_light.py) used 502,977 generated rows from 44 views for 94 epochs. Each target uses 224 samples of the same screen-space estimator. Errors are root mean square differences from that reference, before the final artistic light mix. The first number is the sparse estimate. The second is the fitted result.

| Views and report | Rows | Occlusion RMSE | Bounced RGB RMSE |
| --- | ---: | ---: | ---: |
| [10 validation views](relight-validation.json) | 115,200 | 0.03824 → 0.03301 | 0.00468 → 0.00398 |
| [18 further camera poses](relight-test.json) | 207,360 | 0.04136 → 0.03529 | 0.00548 → 0.00449 |
| [30 poses on the five new courses](relight-atlas.json) | 345,600 | 0.04361 → 0.03707 | 0.00419 → 0.00337 |

On the new courses these relative reductions are 15.0% and 19.5%. The near-flat subset **regressed** slightly. Where the target occlusion was below 0.003, mean predicted occlusion rose from 0.000174 to 0.000238. An off-screen wall cannot contribute. A dense screen-space estimate is still an approximation to light transport.

### 1,384 parameters for detail

The [footprint](../src/footprint.js) supplies 20 values. Eight describe local luminance, four describe depth changes, four describe the centre and local spread and four describe the reprojected sample. It rejects out-of-frame hits, checks depth and colour, clips the previous RGB to the axial neighbourhood and attenuates fast motion. Signed depth marks unsafe reuse. Moving objects, rider neighbourhoods, changing water, reflective asphalt and snow all limit history. There is no dense per-object motion-vector buffer.

A 20 → 28 → 24 → 4 network scores horizontal, vertical, diagonal and previous-frame candidates relative to the centre. Each exponentiated score is divided by one plus the sum of scores. The remaining mass belongs to the centre. The result remains inside the measured colour range before additional reflections. The runtime separately limits edge softening, snow and high-contrast corrections. [The underlying idea of predicting filter weights](https://arxiv.org/abs/2202.05977) is useful because the model can choose a direction without inventing a new object.

The [offline fit](../tools/train_surface.py) used 1,424,492 rows from 201 views and 81 epochs. The extra 96 views over the first fit provided a second sampling of structured edges. A prominence term from the reference increases training weight up to 2.4×. A Charbonnier term retains pressure on small intensity errors while a quadratic term keeps large misses in the objective. At runtime, luminance corrections are capped at 0.187 × √(0.005 + Y) × (1 + Y), then attenuated for edges, moving surfaces and snow. On [127,993 validation rows from 18 views](surface-validation.json) the kernel reduced luminance RMSE from 0.02162 to 0.01861. That experiment isolates the kernel. It predates the final lighting, street and foliage changes. It is distinct from the browser tests below. The optional sample archive contains all four sets for reproducible training.

### What happened in motion

[The live test](../tools/audit-history.mjs) renders the same state, camera and clock again at twice the width and height. It integrates each 2 × 2 block in linear radiance and maps luminance through `sqrt(Y / (1 + Y))`. We compare this reference against the multisampled scene and the final detail resolve at the same size. We exclude negative-alpha wet surfaces and depth outside 0.17–3,000 m. Sky and newly added reflections do not have a matching reference in this test.

The time metric is the RMSE of the difference in frame-to-frame changes at each screen pixel. It includes changes due to motion. The edge metric compares horizontal gradients selected by the reference alone, with absolute gradient above 0.085. Results combine pixels rather than giving every scene equal weight.

| Eight camera paths per run | Eligible pixels | Image RMSE reduction | Change RMSE reduction | Edge error reduction | Final edge contrast / reference |
| --- | ---: | ---: | ---: | ---: | ---: |
| [704 × 396, 12 frames each](qa/horizon/reconstruction.json) | 20,153,134 | 8.88% | 9.18% | 8.76% | 96.3% |
| [704 × 396, 60 frames each](qa/horizon/movement.json) | 98,236,044 | 7.84% | 7.62% | 6.10% | 87.3% |
| [1920 × 1080, 8 frames each](qa/horizon/full.json) | 98,382,764 | 7.25% | 7.21% | 6.74% | 91.0% |

All three runs reduced average errors. Some detail softened. At 1080p the contrast ratio on the selected edges went from 97.1% to 91.0%. Absolute error improved by over 0.05 for 17,946 pixels and worsened by that much for 2,541. These short, deterministic paths were used in development. They cannot establish perceptual equivalence to real video, generalisation to other games, or performance on a different computer.

### After tone mapping

The first fit looked good against the sample targets. The conclusion was less clear after exposure and tone mapping. We therefore [captured the final composite](../tools/flip-samples.mjs) three times at each pose. The input to the final pass was the multisampled source, the resolved source or a 2 × 2 linear area average from a 3840 × 2160 render. For sky, ineligible depths and reflective roadway we supplied the same resolved values in all three. Everything downstream shared the same camera, lighting, fog, motion blur, reflections and exposure. The reference only supersamples the eligible scene signal. It cannot test how well the rest of the pipeline works.

We [evaluated the PNGs](../tools/compare_flip.py) with [NVLabs LDR-FLIP](https://github.com/NVlabs/flip) 1.7 at two viewing assumptions. A smaller value indicates less estimated visual difference. PPD is pixels per degree of vision. Each view contributes equally. The change is the relative decrease of the mean of the frame means. For the tail we averaged the 95th percentile of each frame before computing the relative decrease.

| Poses | PPD | Full-frame mean, raw → resolved | Mean decrease | Tail decrease | Frames with lower mean |
| --- | ---: | ---: | ---: | ---: | ---: |
| [Development](qa/horizon/flip-view-67.json) | 67 | 0.032877 → 0.031883 | 3.02% | 3.36% | 18/18 |
| [Development](qa/horizon/flip-view-38.json) | 38 | 0.036829 → 0.035667 | 3.16% | 3.56% | 18/18 |
| [Reserved](qa/horizon/flip-test-67.json) | 67 | 0.027466 → 0.026730 | 2.68% | 3.51% | 17/18 |
| [Reserved](qa/horizon/flip-test-38.json) | 38 | 0.031153 → 0.030308 | 2.71% | 3.50% | 18/18 |

The development poses informed model selection. The 18 reserved views use different stations, camera states and weather, on the same rides. At 67 PPD, the breaking wave at 1,087 m was 0.12% worse. It improved by 0.69% at 38 PPD. Foamy detail and railings deserve a look at actual speed. A still metric cannot tell us whether a rider will perceive a shimmer or whether a scene resembles the real location.

In the companion page, open **One frame, three ways**. The [18 sample locations](qa/horizon/detail/windows.json) were chosen by summing clipped horizontal and vertical sRGB luma differences in the reference alone. We search the inner 80% of the image in six-pixel steps and display a 192 × 108 crop. The [extraction script](../tools/notebook/crop-detail.mjs) checks each RGB row against its source and records both source and sample hashes. The displays show the actual samples in lossless PNGs. The locator is a small JPEG. The score beside each view applies to its entire screen.

### A moving bike on a fast screen

A smooth capture hid a problem in the live ride. The physics run at 120 Hz. Some browser timestamps arrived 8.3 ms apart and others 8.4 ms apart. A frame that landed just before a tick could display the last position again, followed by two ticks of travel. A perfectly good spatial filter cannot repair the camera track in that case.

Following the [fixed-timestep technique](https://github.com/mas-bandwidth/gafferongames/blob/main/content/post/fix_your_timestep.md), [the display sampler](../src/displayPose.js) retains the state just before the last completed physics step. With a fraction of a tick α left in the accumulator, it places the camera's rider at (1 − α) times the prior position plus α times the current one. It then samples the actual curved road at the resulting station. The guide, wheel rotation, crank, lean and airborne motion use the same fraction. The picture follows the simulation by one fixed step, about 8.33 ms. Rendering still uses measured game state. The workout clock, trainer, power samples and CSV continue to use complete steps.

A skip, stage change, new guide or open-course restart drops this interval. A continuous Yosemite wrap retains it. The [tests](../tests/display-pose.test.js) cover rates from 24 to 240 Hz, time rounding, missing ticks, terrain and workout equivalence. Live play and in-game previews use this sampling. The exported film and reference images use exact simulation ticks.

In [five browser demo rides](qa/horizon/live.json), there were 14,293 eligible calls to the renderer. On 1,096 of them the integer tick had not advanced. Both the station and displayed distance advanced on every eligible call. This does not mean every frame reached a screen on time. Fourteen browser callback intervals exceeded 25 ms. [Timing procedure](VERIFY-HORIZON.md#live-movement).

### A bug a screenshot missed

The first export transposed each 4 × 4 coefficient block twice. The Python evaluation could look reasonable even when the GPU computed a different function. Each row of the Python input-by-output matrix must become one column in a GLSL matrix multiplied on the left of a column vector. The exporter now flattens the original block in row order. Three independent checks protect the interface.

* [NumPy fixtures](../tools/probe_models.py) evaluate the exported decimal values and bind the checks to shader hashes.
* [CPU checks](../tests/neural.test.js) compare the emitted block layout through the Three.js matrix convention.
* [A WebGL check](qa/horizon/models.json) compiles and evaluates 96 synthetic inputs per network. Across 768 scalar outputs the largest absolute deviation was 4.77 × 10⁻⁷ or less.

## Reflection and motion controls

[Wet-road rays](../src/puddles.js) keep the existing material response unless a positive crossing survives refinement. [A three-size synthetic wall test](qa/horizon/reflections.json) checks both real hits and open sky. The test covers a deliberately simple geometry.

[City rivers](../src/atlas/river.js) combine eight moving waves, projected footprint filtering and the slope variance of unresolved detail. [Holding the camera, actors and mirror fixed](qa/horizon/rivers.json) isolates the water clock at 24 Hz for two seconds per river. All three masks changed on successive samples. These tests establish motion in the render. The waves, fountain and boat timings are authored simulations.

Review the original [source ledger](HORIZON-LOG.ko.md) for what was directly observed, what came from a creator's description, and which claims were tested locally.
