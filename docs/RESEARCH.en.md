# Pelagic research log

[한국어 원문](RESEARCH.md) · [Source ledger](sources.csv) · [Version study](https://keeneye7.github.io/)

The first 25 entries record our initial studies. The next 19 follow the work on version 1.0. The evidence column distinguishes our viewing notes, creator explanations and technical documents. Experiments describe Pelagic only.

| Study | Evidence | What we tried |
| --- | --- | --- |
| 1. [Lighting workflow](https://x.com/Dimillian/status/2136888376188170682) · [Details](https://developers.openai.com/blog/building-afterlight-with-astra) | Creator | Compute static occlusion and some cloud light in advance. A new player does not need the original terrain or training toolchain. |
| 2. [Order of operations](https://x.com/Dimillian/status/2123333836268294258) | Creator | Inspect the underlying scene, shadows and reflections before exposure and motion effects. Move the camera when the bike obstructs the road. |
| 3. [Scene review](https://x.com/prasenx/status/2131815679796052441) · [Details](https://github.com/StarKnightt/world-taste/tree/main/skills/world-taste) | Creator | Use stable camera stations and review nearby frames. A 31-view pass exposed an arm crossing the lens and a board contact issue. |
| 4. [Nanolize](https://x.com/Ldataengineer/status/2135405322789425411) · [Details](https://github.com/NVlabs/nanolize/tree/main/nano-code2video/skill) | Document | Record station, time, starting speed, camera and watts for each take. Capture cadence and real-time browser performance are separate measurements. |
| 5. [Joint contact](https://x.com/marginsystems/status/2136878704206966793) · [Details](https://github.com/marginsystems/threejs-game-rendering) | Document | Hands follow grip targets. On a tight bend we corrected a first-person sleeve that crossed the lens. |
| 6. [Wave layers](https://x.com/wobsobby/status/2135856472932368562) · [Details](https://github.com/dxu/wobble-fx) | Document | Separate depth, reflection, transmission, foam and board wake. A folded crest needs its own surface. |
| 7. [Cloud transport](https://x.com/charles_grassi/status/2117186273513287833) · [Details](https://charlesgrassi.dev/blog/neural-volumetric-clouds/) | Document | Learn in-scattering from a synthetic volume, then bake the prediction into a small 3D lookup. Held-out R² was 0.920 over 16,384 samples. This measures one light term. |
| 8. [Ambient occlusion](https://x.com/N8Programs/status/1664813174728654849) · [Details](https://github.com/N8python/n8ao) | Creator | Estimate occlusion at half resolution, then resolve it using depth differences on the two higher settings. |
| 9. [Silhouettes](https://x.com/benhouston3d/status/2111214926782173339) · [Details](https://github.com/mrdoob/three.js/pull/35052) | Creator | Check the helmet and spokes for dark fringes. We did not implement the reference's separate specular occlusion technique. |
| 10. [Following the rider](https://x.com/Ak47m_Dev/status/2136391316116508704) | Viewed | Use independent damping for gaze and bike lean. Compare three cameras at the same speed. |
| 11. [Glass-like water](https://x.com/loouis___/status/2136560326590308774) | Viewed | Separate the dark body from the thin bright lip as a function of viewing direction and wave height. |
| 12. [Moving barrel](https://x.com/JasonMichalas/status/2136863450777125064) | Viewed | Freeze bike position and camera, then advance the environment for nine seconds. The sky closes and opens in the 540-frame capture. |
| 13. [Render method](https://x.com/JasonMichalas/status/2136863450777125064) | Creator | The author described individual renders. We record engine output with a fixed clock and measure GPU time separately. |
| 14. [Sunset clouds](https://x.com/FinnFahrenkrug/status/2136085100198551807) | Viewed | Separate light reaching the warm edge from the light in the shaded interior. Use the learned approximation only in flight conditions. |
| 15. [Coastal road](https://x.com/saurabhsawarn1/status/2135283432137933129) | Viewed | Preserve continuity across mesh boundaries and changes of origin. Check the horizon and the nearby road together. |
| 16. [Speed on a ridge](https://x.com/ChrisSlacker/status/2126980799702749238) | Viewed | Move foreground objects through the edge of the frame and check the same ride with visual effects reduced. |
| 17. [Volcanic descent](https://x.com/ChrisSlacker/status/2126980799702749238) | Creator | Use the creator's account as a design reference. The game contains its own terrain and no frames or assets from the post. |
| 18. [Roadside canopy](https://x.com/ChrisSlacker/status/2126980799702749238) | Viewed | Compare a passing tree against the far coastline at 99 m. Fit foliage to the road through bends. |
| 19. [Ocean reefs](https://x.com/ChrisSlacker/status/2126980799702749238) | Viewed | Use terrain depth and distance to shore to animate wave bands on either side of the island. This is a visual approximation. |
| 20. [Mountain and bay](https://x.com/ChrisSlacker/status/2126980799702749238) | Viewed | Layer distant islands behind nearer ridges and inspect the reveal at 99 m and 194 m. |
| 21. [Snow park](https://x.com/super__regional/status/2136914241374589133) | Viewed | Use banks and a sequence of jumps. The track and takeoffs are fictional. |
| 22. [Powder](https://x.com/rektober/status/2136851787277533579) | Viewed | Combine Verbier elevation with generated trees, houses and weather. Follow lingering snow spray through a low cloud layer. |
| 23. [Mountain pass](https://www.youtube.com/watch?v=PH-kqdzTgqE) | Viewed | Study sight lines to the lead rider and the spacing of stone markers at 48, 98, 215, 303 and 372 seconds. Vary the roadside by slope. |
| 24. [Ski descent](https://www.youtube.com/watch?v=k12GHIJB92c) | Viewed | Contrast tracks against the white surface and switch between sun and low cloud. Translate the reference into a bicycle run. |
| 25. [Turn motion](https://x.com/su8erlemon/status/1036711254600036353) · [Details](https://developer.nvidia.com/gpugems/gpugems3/part-iv-image-effects/chapter-27-motion-blur-post-processing-effect) | Document | Use current depth and consecutive camera matrices to estimate image displacement. Keep the near bars readable. |
| 26. [Water and light](https://x.com/JasonMichalas/status/2136863450777125064) | Viewed | Inspect a neighbouring wave in reflection, tint light by its travel under water and stretch droplets along their apparent motion. |
| 27. [Shallow sand](https://x.com/JasonMichalas/status/2136863450777125064) | Viewed | Bake concentrations of refracted sunlight and sample them at the bent view ray's intersection with the sandy floor. |
| 28. [Thin sheets](https://x.com/JasonMichalas/status/2136863450777125064) | Viewed | Estimate fall time from height and tangent. Animate the lip, the foam below and the droplets separately. |
| 29. [Board contact](https://x.com/loouis___/status/2136560326590308774) | Viewed | Use the history of both rails to drive the wake and spray. Adjust spread during a turn. |
| 30. [Distant reefs](https://x.com/ChrisSlacker/status/2126980799702749238) | Viewed | Move the leading wave and trailing foam at different rates near the shore. Estimate depth from the game terrain. |
| 31. [Morning coast](https://x.com/saurabhsawarn1/status/2135283432137933129) | Creator | Use the author's stated mood as a cue. The post alone does not establish what rendering method was used. |
| 32. [Across the bay](https://x.com/saurabhsawarn1/status/2135283432137933129) | Viewed | Fit small clusters of houses to the measured slope. Check separation between village and cliff at three viewing distances. |
| 33. [Coastal parallax](https://x.com/saurabhsawarn1/status/2135283432137933129) | Viewed | Give railings, sills, awnings, benches and steps physical depth. Compare the near pavement to the buildings from 1,193 m. |
| 34. [Village reveal](https://x.com/saurabhsawarn1/status/2135283432137933129) | Viewed | Separate glass from the room behind it. Follow a moving view starting at 2,673 m past an awning and bell tower. |
| 35. [Madeira villages](https://visitmadeira.com/en/blog/hannah-and-nick/5-charming-villages-in-madeira-you-can-t-miss/) | Document | Vary roof and facade silhouettes from the village centre to its outskirts. No one town is reconstructed. |
| 36. [Amalfi Coast](https://whc.unesco.org/en/list/830) | Document | Tie terraces and stone retaining walls into the changing grade. Reserve stair space before planting shrubs. |
| 37. [Bridge deck](https://www.goldengate.org/exhibits/hanging-the-roadway-deck/) | Document | Separate main cables, paired hangers, clamps and supports. Inspect their motion relative to the deck while riding under a tower. |
| 38. [Bridge spans](https://www.goldengate.org/exhibits/how-the-bridge-spans-the-golden-gate/) · [Details](https://www.goldengate.org/bridge/history-research/statistics-data/design-construction-stats/) | Document | Check sag and clearance on a virtual bridge near 845 m. This is an artistic model, not a structural analysis. |
| 39. [Passing through cloud](https://x.com/FinnFahrenkrug/status/2136085100198551807) | Viewed | At 1, 9, 17, 26 and 35 seconds compare fine high wisps and close banks. Shear the higher forms with crosswind and pull the camera back as wings unfold. |
| 40. [Atmosphere](https://onlinelibrary.wiley.com/doi/full/10.1111/cgf.14050) | Document | Weight the long horizon path and blue zenith differently. Pelagic mixes four measured skies with altitude-dependent lighting. |
| 41. [Volumetric forms](https://www.guerrilla-games.com/read/nubis-evolved) | Document | Store broad shapes in a 128³ volume and erode them with smaller moving fields. The underlying volume repeats. |
| 42. [Corner entry](https://www.youtube.com/watch?v=PH-kqdzTgqE) | Viewed | Enter at 67 km/h from 673 m without drafting. At a constant 160 W, 0.9 and 1.0 reach 28.14 and 37.15 km/h after six seconds. The recorded cyclist used different inputs. |
| 43. [Exposure](https://google.github.io/filament/Filament.html) | Document | Estimate scene luminance at low resolution. Meter the gallery entrance and exit separately from colour rendering. |
| 44. [Highlights](https://github.com/sobotka/AgX/blob/main/config.ocio) | Document | Check whether bright snow and ridgelines retain colour. The game uses its own transform and does not ship a copy of AgX. |
