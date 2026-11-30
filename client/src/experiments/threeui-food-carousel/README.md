# Experiment: ThreeUI CharacterCarousel (Wave) for food

Prototype only, on branch `feature/threeui-food-carousel-test`. Do not merge into `main`.

Replaces the "Made for your break" food grid (category **All**, empty search) with the
ThreeUI CharacterCarousel wave variant, showing the real menu items. Selecting a card
opens the usual item sheet with "Add to plate". It starts horizontal on laptops and
vertical on phones and keeps the upstream idle twist between the two; any interaction
eases back to the starting layout. On phones, dragging up/down browses every card.
Sideways trackpad swipes move the cards; a normal vertical wheel keeps scrolling the page.
Cards are wider than upstream (and photos square) so food doesn't look squished.

## What changed from the exact ThreeUI source

`threeui/sources/food-wave.html` is the registered `character-wave.html` with only:

1. The profile data (4 embedded portraits + 9 profiles) swapped for 9 mock foods
   (same tile count, same four card colours).
2. The card template: food image, name, category (in the old role line), price
   (in the old "Follow me" pill), and an optional Bestseller/New tag on the image.
3. One added `.tag` CSS rule for that tag, plus title/aria labels.

The wave maths, perspective, motion, pointer/wheel/keyboard handling, idle drift,
orientation toggle (space / double-click), responsive horizontal-to-vertical switch
and reduced-motion handling are byte-for-byte the upstream code.
`threeui/CharacterCarousel.tsx` is upstream except that it imports `food-wave.html`
and does not vendor the filmstrip document. See
`/experiments/threeui-character-wave-upstream/` for the pristine files and SHA-256s.

## Turning it off

- Quick: set `THREEUI_FOOD_CAROUSEL = false` in `FoodWaveCarousel.tsx`.
- Fully: delete this folder, `/experiments/threeui-character-wave-upstream/`, and the
  two lines marked `EXPERIMENT: ThreeUI food carousel` in `pages/Home.tsx`.
- Or just delete the branch.

No backend, API or schema changes: the carousel reads the same `menu` list as the grid.
