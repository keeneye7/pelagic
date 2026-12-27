# Contributing to Pelagic

Start with `npm ci` and `npm run dev` on Node.js 22.12 or later. For an overview of the ride, see the [player guide](PLAY.md). The [production notes](https://keeneye7.github.io/) show what changed between 0.9 and 1.0.

For gameplay changes, record the route, distance, power, camera, weather, device resolution and quality. Use the same inputs for both renders. A clip is especially useful when the issue involves motion, a change of surface or a floating origin. Include the steps to reproduce in your issue or pull request.

- Keep English and Korean controls in [src/ui.js](src/ui.js) together. Check a narrow screen, a wide screen, keyboard navigation and reduced motion.
- Test trainer work with the [virtual peripheral](skills/indoor-trainer-game/SKILL.md) first. Keep power input usable without granting resistance control. Record any real equipment checks separately, including model, firmware and browser.
- For new assets, document the source, author, licence, processing steps and any required attribution. Keep original videos and personal ride logs out of the repository.
- Run `npm run verify`. For a packaged change, check the local server and `npm run portable` offline. Keep generated downloads out of Git.

For a reproducible report, remove private locations, Bluetooth identifiers, rider information, tokens and unrelated browser data before sharing a log.
