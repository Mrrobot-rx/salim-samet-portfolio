# Performance — P1

Budget: Galaxy A24-class mid-range Android, mobile networks. $0 hosting
(Cloudflare Pages target at deploy time — **not deployed**).

## Current bundle (verified by `npm run build`, 2026-12-11)

| Asset | Raw | gzip |
|---|---|---|
| `index.js` | 336.40 kB | 102.39 kB |
| `index.css` | 68.26 kB | 10.70 kB |
| `Assistant.js` (lazy) | 11.23 kB | 3.27 kB |
| `Assistant.css` (lazy) | 6.89 kB | 1.54 kB |

P1 delta vs P0: +18 kB raw JS (lucide-react subset, Intro, WorldMap,
WorldBackground). Assistant copy remains a separate lazy chunk.

## Background canvas (`WorldBackground`)

- ONE loop for the whole site (replaces Signal-local canvas).
- Particle count scales with viewport area: 24–72, cell-grid link lookup
  (no O(n²) all-pairs), DPR clamped to 1.5.
- Pauses when the tab is hidden; one static frame for
  `prefers-reduced-motion` and Data Saver (`navigator.connection.saveData`).
- Resize rebuild is debounced (180 ms).

## Known costs / follow-ups

- Google Fonts `@import` (Geist, Space Grotesk, Noto Sans Arabic):
  render-blocking CSS import. Self-hosting with Fontsource is the planned
  P2/P3 fix — not done in P1 to avoid new native-build risk on Android.
- Main JS grew with lucide-react; tree-shaking keeps only imported icons
  (2258 modules transformed is mostly lucide's per-icon files).
- Canvas FPS on the Galaxy A24 is **not measured** — no browser tool here.
  Verify on device before P2 adds any 3D.

## Modes (planned, not yet implemented)

Auto / High / Balanced / Battery Saver quality switch is a P2 item alongside
the lazy 3D layer; until then the 2D background auto-degrades via the
Data Saver + reduced-motion paths above.
