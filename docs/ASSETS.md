# Assets — P1

No paid image generation was used ($0 budget). No human portraits, faces,
logos, or watermarks anywhere. All visuals are code.

## Inventory

| Asset | Type | Location |
|---|---|---|
| `SS` brand mark | Inline SVG (animated rings) | `src/components/Logo/` |
| World background | Canvas 2D (particles/stars/links) | `src/components/WorldBackground/` |
| World map orbits | Pure CSS rings + radial glow | `src/components/WorldMap/WorldMap.css` |
| Portal icons | lucide-react (MIT) single family | `WorldMap`, `Contact`, `Signal`, `Intro` |
| GitHub/LinkedIn marks | Inline SVG paths (brand icons were removed from lucide-react v1) | `src/pages/Contact/Contact.tsx` |
| Mr Robot avatar | Abstract CSS/SVG bot in Assistant | `src/components/Assistant/` |

## Rules going forward

- One icon family (Lucide). Brand marks (GitHub/LinkedIn) stay inline SVG.
- Section artwork stays procedural SVG/CSS or optimized WebP/AVIF generated
  locally — never baked-in text inside images, never faces/portraits.
- Any future AI image generation happens server-side behind a flag with the
  owner's approval and budget check; prompts + a manifest will be recorded
  here before anything ships.
- Fonts: Google Fonts (Geist, Space Grotesk, Noto Sans Arabic) via CSS
  `@import` for now; self-host (Fontsource) planned for P2/P3.
