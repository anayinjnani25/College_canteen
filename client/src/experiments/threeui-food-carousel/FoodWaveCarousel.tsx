import { CharacterCarousel } from "./threeui/CharacterCarousel";
import "./threeui/threeui.css";
import "./food-carousel.css";

/**
 * EXPERIMENT: ThreeUI CharacterCarousel (Wave) showing mock food cards in place of
 * the "Made for your break" grid. Props match the configured ThreeUI usage.
 * To go back to the original food cards, set THREEUI_FOOD_CAROUSEL to false
 * (or delete this folder and the two marked lines in pages/Home.tsx).
 */
export const THREEUI_FOOD_CAROUSEL = true;

export function FoodWaveCarousel() {
  return (
    <div className="shader-frame threeui-food-carousel">
      <CharacterCarousel
        variant="wave"
        speed={1.0}
        scale={1.3}
        opacity={1.0}
        hue={0}
        saturation={1.0}
        brightness={1.0}
      />
    </div>
  );
}
