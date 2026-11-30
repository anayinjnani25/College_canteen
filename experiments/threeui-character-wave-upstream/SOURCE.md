# ThreeUI CharacterCarousel (Wave), pristine upstream

Reference copy only. Nothing here is imported by the app or type-checked
(it sits outside `client/src`). It exists so the adapted copy in
`client/src/experiments/threeui-food-carousel/threeui/` can be diffed against
the exact registered source.

- Registered bundle: https://threeui.com/source-code/character-wave.json (id `character-wave`, schemaVersion 1)
- License: MIT (ThreeUI Community package `@designcodeio/threeui@1.2.0`, which also ships this component)

| Registered path | SHA-256 (matches bundle) |
| --- | --- |
| `src/shaders/character-carousel/CharacterCarousel.tsx` | `3bc9c80e8201be3cde79697e8cddba6f4f8b1a3c4a5fb7ce7533dd6479409472` |
| `src/shaders/character-carousel/sources/character-wave.html` | `6726cf0db527043b2d5f15efb10ecfd059863ca2349c4099f5de161f94124a03` |
| `src/shaders/threeui.css` | `efe4447139f1358dd8e9be68edf6fa46cbefbd1de423a4d6c439ca61d2c8eccf` (not copied in full: it is the stylesheet shared by every ThreeUI component; the two `.threeui-background` rules the carousel uses are in the experiment's `threeui/threeui.css`) |

Verify with `sha256sum` on the files in `src/`.
