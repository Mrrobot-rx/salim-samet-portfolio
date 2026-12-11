# Digital World Architecture — P1

Owner: Salim Samet. Brand: **SALIM SAMET — THE DIGITAL WORLD**.
Hosting target: Cloudflare Pages (**not deployed** — publishing requires
separate approval). AI budget: $0.

## Layers (browser SPA)

```
LanguageProvider  (locale, RTL dir, dot-path t())
└─ AssistantProvider (chat history, offline FAQ state)
   ├─ WorldBackground   single persistent canvas, z-index 0
   ├─ Intro             skippable boot dialog (once per browser)
   ├─ Header            conventional accessible nav (always usable)
   ├─ main (z-index 10)
   │   ├─ Signal        01 SIGNAL CORE
   │   ├─ WorldMap      eight-destination portal index
   │   ├─ Mindset       02 ORIGIN (also hosts Creative Dimension link target #mindset)
   │   ├─ Journey       timeline
   │   ├─ Capabilities  03 SYSTEMS
   │   ├─ Lab           04 INNOVATION LAB
   │   ├─ Knowledge     06 MEMORY ARCHIVE
   │   ├─ Connections   07 GLOBAL GATEWAY
   │   └─ Contact       08 TRANSMISSION
   └─ Assistant (lazy)  Mr Robot offline preview, honest labelling
```

Destinations map to existing sections — no content was removed or renamed
in the DOM ids (`#signal #mindset #journey #capabilities #lab #knowledge
#connections #next-signal`); WorldMap portals point at those anchors.

## Data & i18n

- `src/data/profile.ts` is the single source of truth, including the
  owner-supplied contacts: `Salimsamet00@gmail.com`, GitHub `Mrrobot-rx`,
  LinkedIn `salim-samet-ai`, WhatsApp `+213669989786`. X/Twitter is absent
  until the owner provides a handle — never invented.
- Locales: en / fr / ar / ar-DZ (German is a *profile* language, A1; a German
  UI locale is a later decision). RTL via `dir` on `<html>`; bidi isolation
  for email/phone values.

## Future server boundary (P2+, not built)

Cloudflare Pages Functions would hold all secrets and expose
`POST /api/chat`, `POST /api/contact`, `POST /api/image` (feature-flagged).
No `VITE_*` secrets, ever. `.env.example` lists placeholder names only.
Mr Robot stays in offline-fallback mode until a verified free provider
exists; Creative Lab shows an honest unavailable state until configured.

## Performance rules

See `docs/PERFORMANCE.md`. One canvas loop, DPR ≤ 1.5, static frame for
reduced-motion/Data Saver, lazy Assistant chunk, lazy 3D (P2) over the
current 2D fallback.

## P2 — explorable orbital station (this section)

Branch `feat/digital-world-p2`. One continuous station instead of eight
scenes; the DOM portfolio stays mounted underneath as the always-available
accessible layer. Entry point: "EXPLORE THE STATION" on the WorldMap grid.

```
src/world/
├─ destinations.ts    shared model: 8 destinations, ring positions,
│                     accent colors, canonical DOM hrefs (single source
│                     for WorldMap 2D portals + 3D station + HUD)
├─ gameStore.ts       zustand store: quality mode, visited set (persisted),
│                     nearest/near destination, interaction target;
│                     mutable worldInput + robotPosition for the loop
├─ RobotExplorer.tsx  original procedural robot avatar (no model file):
│                     metallic shell, emissive face, articulated limbs,
│                     walk cycle, idle bob, blink, antenna pulse,
│                     interact arm-raise; movement + station bounds
├─ OrbitalStation.tsx hub core + halo, deck, spokes, 8 destination
│                     pavilions (portal arch, holo ring, beacon, canvas
│                     label sign), planet + atmosphere + rings, distant
│                     structures, instanced starfield, fog, follow camera
└─ DigitalWorld.tsx   lazy shell: WebGL probe, Canvas, keyboard
                      (WASD/arrows/E/M/Esc), touch joystick + big interact
                      button, proximity prompts, map overlay (M),
                      quality selector, WebGL-failure fallback UI
```

Stack decisions (verified against npm registry 2026-12-11):

| Package | Version | Why |
|---|---|---|
| `three` | 0.187.0 (MIT) | R3F peer `>=0.156`; exact match available |
| `@react-three/fiber` | 9.8.2 (MIT) | peer `react >=19 <19.4` — matches React 19.3.1 |
| `zustand` | 5.1.0 (MIT) | game/HUD state outside React render loop |
| `@types/three` | 0.187.0 (dev) | typesVersion start `>=5.6` — fits TS 5.6.3 pin |

Deliberately **not** installed: `@react-three/drei` (compatible, but pulls
hls.js/mediapipe/troika etc. — heavy for a mid-range Android target),
Rapier (no real physics needed), GSAP/Motion (CSS + rAF suffice), any
postprocessing (bloom deferred until measured on device).

Quality modes: Auto (Data Saver → battery; low-core/memory → balanced;
else high), High, Balanced, Battery saver (DPR 1, no shadows, fewer stars,
static-ish). Persisted in localStorage; visited destinations persist too.

Interaction: proximity prompt (E / button / tap destination structure) →
marks visited, sets the DOM hash, closes the world onto the real section.
The 3D world never replaces DOM content — Contact details, email, WhatsApp
remain one click away at all times.

## Phase status

- **P0** stability/real functionality — done (tag `p0-complete`).
- **P1** visual rebuild — done (tag `p1-complete`, commit `ad1d3c4`).
- **P2** explorable station + robot — done on `feat/digital-world-p2`
  (see TEST-RESULTS; on-device verification still pending).
- **P3** Mr Robot live-AI adapter + Creative Lab + SEO routes — directive
  received; needs a verified free provider before any live mode.
- **P4** discovery polish, character reactions, MCP/n8n evaluation.
- **P5** final audits + deployment config (publish only on approval).
