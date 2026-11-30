import { useEffect, useMemo, useRef } from "react";
import type { MenuItem } from "@/lib/canteen-data";
import { money } from "@/lib/canteen-data";
import { CharacterCarousel } from "./threeui/CharacterCarousel";
import "./threeui/threeui.css";
import "./food-carousel.css";

/**
 * ThreeUI CharacterCarousel (Wave) showing the canteen menu in the
 * "Made for your break" section. Horizontal on laptops, vertical on phones.
 * Selecting a card opens the same item sheet as the food grid, with "Add to plate".
 * To go back to the original food cards, set THREEUI_FOOD_CAROUSEL to false.
 */
export const THREEUI_FOOD_CAROUSEL = true;

type Props = {
  items: MenuItem[];
  onOpen: (item: MenuItem, el: HTMLElement) => void;
};

export function FoodWaveCarousel({ items, onOpen }: Props) {
  const frameRef = useRef<HTMLDivElement>(null);
  const onOpenRef = useRef(onOpen);
  onOpenRef.current = onOpen;

  const headInjection = useMemo(() => {
    const foods = items.map(item => ({
      id: item.id,
      name: item.name,
      category: item.category,
      price: money(item.price),
      tag: item.badge,
      // Absolute URLs, since the carousel document lives in a sandboxed iframe.
      image: new URL(item.image, document.baseURI).href,
    }));
    const json = JSON.stringify(foods).replace(/</g, "\\u003c");
    return `<script>window.__CANTEEN_FOODS__=${json};</script>`;
  }, [items]);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      const frame = frameRef.current?.querySelector("iframe");
      if (!frame || event.source !== frame.contentWindow) return;
      const data = event.data as { type?: string; id?: string } | null;
      if (data?.type !== "canteen-food-open") return;
      const item = items.find(i => i.id === data.id);
      if (item && frameRef.current) onOpenRef.current(item, frameRef.current);
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [items]);

  return (
    <div ref={frameRef} className="shader-frame threeui-food-carousel">
      <CharacterCarousel
        variant="wave"
        speed={1.0}
        scale={1.3}
        opacity={1.0}
        hue={0}
        saturation={1.0}
        brightness={1.0}
        headInjection={headInjection}
      />
    </div>
  );
}
