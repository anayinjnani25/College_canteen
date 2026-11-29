// SVG lens used by the Liquid Glass material (see pages/home-liquid.css).
// A displacement map that is neutral in the middle and bends the backdrop near the edges,
// so the glass refracts what's behind it instead of just blurring it.
const map = (inset: number, radius: number, soften: number) =>
  "data:image/svg+xml," + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="none">` +
      `<defs><linearGradient id="r" x1="0" x2="1"><stop offset="0" stop-color="#f00"/><stop offset="1" stop-color="#000"/></linearGradient>` +
      `<linearGradient id="g" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#0f0"/><stop offset="1" stop-color="#000"/></linearGradient>` +
      `<filter id="s" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${soften}"/></filter></defs>` +
      `<rect width="100" height="100" fill="#000"/><rect width="100" height="100" fill="url(#r)"/>` +
      `<rect width="100" height="100" fill="url(#g)" style="mix-blend-mode:screen"/>` +
      `<rect x="${inset}" y="${inset}" width="${100 - inset * 2}" height="${100 - inset * 2}" rx="${radius}" fill="rgb(128,128,128)" filter="url(#s)"/>` +
    `</svg>`
  );

function Lens({ id, scale, inset, radius, soften }: { id: string; scale: number; inset: number; radius: number; soften: number }) {
  return (
    <filter id={id} x="0" y="0" width="1" height="1" primitiveUnits="objectBoundingBox" colorInterpolationFilters="sRGB">
      <feImage href={map(inset, radius, soften)} x="0" y="0" width="1" height="1" preserveAspectRatio="none" result="map" />
      <feDisplacementMap in="SourceGraphic" in2="map" scale={scale} xChannelSelector="R" yChannelSelector="G" />
    </filter>
  );
}

export function LiquidGlassDefs() {
  return (
    <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: "absolute", width: 0, height: 0, overflow: "hidden" }}>
      <defs>
        {/* Small controls: strong bend at the rim */}
        <Lens id="lg-lens-pill" scale={0.12} inset={18} radius={30} soften={7} />
        {/* Large panels: a thin refracting edge, calm middle for reading */}
        <Lens id="lg-lens-panel" scale={0.035} inset={8} radius={10} soften={4} />
      </defs>
    </svg>
  );
}

/** SVG filters inside backdrop-filter only render in Chromium; elsewhere the CSS falls back to blur + rims. */
export function supportsLens() {
  const ua = navigator.userAgent;
  return /Chrome\/\d+/.test(ua) && !/\b(CriOS|FxiOS)\b/.test(ua);
}
