# Preparing the rider surfaces

The [private studio](../../docs/RIDER-STUDIO.md) runs from the small outputs in [public/rider](../../public/rider). Building or playing the game requires no Python installation, checkpoints, API keys or remote rendering. Only rerun these steps to regenerate the geometry or motion data. Use a clean working copy since the scripts replace the generated files.

[San Kim and Face 06](../../docs/SAN.md) use the existing GNM topology, a generated pigment reference and a separate haircut. The preset needs no new body download.

## Inputs

This build was checked with Python 3.12.16 on Apple silicon. Keep the downloads outside Git. From the Pelagic root in a POSIX shell, prepare the inputs with the commands below.

```sh
set -eu
work=$(mktemp -d)
models="$work/models"
mkdir -p "$models"
python3.12 -m venv "$work/venv"
. "$work/venv/bin/activate"
python -m pip install -r tools/rider/requirements.txt

git clone https://github.com/google/GNM.git "$models/GNM"
git -C "$models/GNM" checkout --detach 69a73d4e70c0daacdb2af9e71cc8e52260868781
git clone https://github.com/zhojyu/nedo.git "$models/nedo"
git -C "$models/nedo" checkout --detach c9134bfb432291fb196ecbac6e19c8f402718c62

release=https://huggingface.co/google/gnm-v4/resolve/8d61589a34a9d2edbaf29a36bf280421f3aab632/v4_0
for file in gnm_body.npz gnm_head.npz checksums.sha256
do
  curl --fail --location "$release/$file" --output "$models/$file"
done
(cd "$models" && grep -E '  gnm_(head|body)\.npz$' checksums.sha256 | shasum -a 256 -c -)
```

The scripts also check the two model digests. The [NeDO checkpoint](https://github.com/zhojyu/nedo/tree/c9134bfb432291fb196ecbac6e19c8f402718c62/checkpoints) is `checkpoints/2026-12-08.pt` in its checkout. Its SHA-256 is `5df65e05d5b5f9247aa3b35abc78bd22505d395375afcaa14f8263476f85762a`. Keep Python assertions enabled.

## Build in order

```sh
python tools/rider/bake.py "$models"
python tools/rider/mesh.py "$models"
python tools/rider/forms.py "$models"
python tools/rider/expressions.py "$models"
python tools/rider/cloth.py "$models"
npm ci
npm test
```

| Output | Process | Bytes |
| --- | --- | ---: |
| `heads.bin` | Four base identities per model, each with 12,477 vertices, shared indices, masks and baked occlusion | 860,596 |
| `body.bin` | Torso cross sections sampled on the GNM Body basis | 4,812 |
| `surface.bin` | One continuous, 15-bone body and garment surface, skinning weights and zones | 985,048 |
| `forms.bin` | Six body and four facial controls, plus two relaxed hand poses | 206,780 |
| `expressions.bin` | Sparse facial offsets and directional skin strain for a smile, brow compression and inhalation | 52,064 |
| `cloth.bin` | Eight displacement sequences with a periodic phase | 344,384 |

The original four files and the later shape bake each reproduced byte for byte on the development machine. The reference SHA-256 digest of `forms.bin` is `ba7654d2d2308b3277b9744e40db6dd2d826a96712ee55a58284686a004d45e7`. A different accelerator or numeric library can change rounding. Keep the digest comparison and render checks separate.

[GNM v4](https://huggingface.co/google/gnm-v4) supplies independent head and body models. [The sampler](https://github.com/google/GNM/tree/69a73d4e70c0daacdb2af9e71cc8e52260868781) uses the v3 semantic decoder for the v4 head. The fifth identity for each model starts from its fourth mesh. [Camellia](../../docs/CAMELLIA.md) records the extra pigment source for the female fifth identity. Pelagic applies its local sculpt and the collar constraint after loading the binary data.

[Shape preparation](forms.py) first checks the source digests and the triangle ordering of both fitted surfaces. It projects local guides onto 100 fixed-skeleton [Body basis vectors](https://github.com/google/GNM/blob/main/gnm/shape/README_BODY.md) and 253 [Head identity components](https://github.com/google/GNM/blob/main/gnm/shape/README_HEAD.md) using regularized least squares. The local target contributes 22% before smoothing, masking and limiting. The closed smile averages 48 seeded expression samples and isolates cheeks and lip corners. The relaxed fingers use the wrist frame and exclude every vertex used by the riding glove. The browser receives only quantized offsets with sparse vertex indices. Keep the input checkpoints outside this repository.

[Expression preparation](expressions.py) checks the same head topology and averages 64 seeded samples for each expression it uses. The three local fields share the rest mesh across all 12 faces. Masks protect the eyelid margins and collar. A short filter at the mouth corners keeps the opening continuous. For each affected vertex the bake also fits a local tangent plane and measures compression along two axes from the quantized movement. Two bytes per active vertex control the depth and width of the temple, brow and cheek lines in the shader. The player derives normal deltas for the edited geometry. The reference SHA-256 digest of `expressions.bin` is `7c398ccec4b97ace9bfb21e24c4242a0d356c36f0d0a7b4d8332d55b9fbd987f`. See the [portrait and drivetrain study](../../docs/ATELIER.md).

[Cloth preparation](cloth.py) runs the authors’ learned NeDO optimizer on CPU with garment-specific forces, pinned edges and projection. Each of two body variants has jersey, crop, tank and shell sequences. A 32 × 21 grid is sampled over 32 phases, with 16 updates per phase and two settling cycles. For the female crop cache the median ratio of final to initial free-node gradient norm was 0.3923. The largest outward offset before the runtime mask was 2.3182 mm. This ratio measures convergence of the bake, with no direct claim about physical accuracy.

At runtime the shader interpolates samples on the GPU and the support response is damped separately. Hardtop uses the crop cache, City dress the tank cache. The Hardtop panel pattern and cut, including the cross-back and cuffs, are [separate shader logic](../../src/hardtop.js). There is no live finite-element solve. No GNM basis data or NeDO network weights are required by the player.

## Refresh the starter images

Start `npm run dev` and keep the local Vite server running. The capture commands use Nabitab with its local CLI. Set `NABITAB_BIN` if the CLI is installed somewhere other than `$HOME/.nabitab/nabitab`. Use new output folders on each pass.

```sh
work=$(mktemp -d)
PELAGIC_CARDS_DIR="$work/cards" npm run cards:riders -- --port 5173
cp "$work"/cards/*.webp public/rider/
```

Only copy the WebP thumbnails into the player. The cards, ZIPs, and hair comparison PNG are private examples. [Credits](../../public/credits.html) and the license notices for [GNM](../../public/licenses/gnm.txt), [NeDO](../../public/licenses/nedo.txt) and [fflate](../../public/licenses/fflate.txt) travel with the player.
