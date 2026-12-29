# San Kim · 김산

[Player guide](../PLAY.md#try-san-kim) · [한국어](../PLAY.ko.md#김산으로-달리기) · [Studio](RIDER-STUDIO.md)

![San Kim in an Eclipse jersey and a white helmet, riding inside the curl](qa/riders/san.jpg)

San is an original adult cyclist. His sixth starter card combines a 183 cm sprint build, a parted Ripple cut, coffee irises and a midnight blue Eclipse jersey with an ice blue sleeve stripe. The pearl aero bike and dial shoes are interchangeable.

## Try the rider

Start the [local player](../README.md#start-riding). [Inspect the face](http://127.0.0.1:4952/?studio=portrait&rider=san), [open the library](http://127.0.0.1:4952/?studio=library&rider=san) or [start a simulated ride](http://127.0.0.1:4952/?route=surf&demo=san). In the library, choose **San Kim → Use rider** for the complete fit. Select **Hair** or **Kit** to apply one item. The **Save** button commits the draft. You can cancel and keep your previous rider.

The link accepts `san`, `San Kim` or `김산` independent of the UI language. To make a single HTML player that opens the draft in Portrait, run this from the root after `npm ci`.

```sh
node tools/portable.mjs releases/Kim-San/Pelagic.html san
```

Omit the final argument to keep the standard home screen. The special edition opens the draft until the first save. Later launches keep your rider. A direct `demo` or `studio` link takes precedence over the portable preview. The character sheet can export a ZIP with a local recipe and images. Importing a recipe requires a player that knows the new options.

## Model and provenance

- [Face 06](../src/san.js) reshapes the brow, cheek, jaw and eyelids in millimetres on the existing [GNM basis](../tools/rider/README.md). The eyes and facial surface move together. Their draw surfaces stay separate. The sixth fit is available on both models.
- [The male pigment map](../public/rider/san.jpg) was generated for this fictional adult with OpenAI image generation. The [face shader](../src/face.js) samples local color ratios in the rest pose. The lighting, eye glints, iris motion and blink are rendered by the game. No photograph of an individual was supplied or used. The female fit keeps its own skin shading.
- [Ripple](../src/groom.js) has shorter layers for the helmet. Long-hair tie options stay inactive while this style is selected. [Eclipse](../src/fit.js) is a kit color option. The [starter recipe](../src/wardrobe.js) is appended after Yuna to preserve previous card IDs.
- Existing model and data notices apply. See [credits](../public/credits.html) and [GNM notices](../public/licenses/gnm.txt).

## What was checked

The [profile and geometry tests](../tests/san.test.js) cover lookup, recipe import, mixing items, facial UVs and hair. The [route audit](../tools/audit-rider-routes.mjs) includes San among 13 looks on 16 routes and six camera steps. The studio preview, English and Korean labels, ZIP export and reimport were exercised on the local player. iPad mini and iPhone simulator checks covered the portrait and safe-area layout. These checks do not measure sustained performance on either physical device.
