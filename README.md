# SALIM SAMET — THE DIGITAL WORLD

An interactive, futuristic, game-like AI portfolio: a cinematic bootloader opens
into an explorable orbital station where a robot explorer guides visitors
through eight destinations, with a multilingual AI companion (Mr Robot),
browser voice interaction, and a Creative Lab.

![Station](public/og-image.svg)

## Experience

- **Cinematic bootloader** — signal-in-the-darkness → system diagnostics →
  Mr Robot activation → world reveal → ENTER THE WORLD (skippable, replayable,
  reduced-motion safe, deep links never trapped).
- **Orbital station (Three.js / React Three Fiber)** — central hub, planet,
  eight unique destination portals (Signal Core, Origin, Systems, Innovation
  Lab, Creative Dimension, Memory Archive, Global Gateway, Transmission),
  a third-person robot explorer with contextual animations, joystick + WASD
  movement, camera orbit, game HUD, and a spatial orbital map.
- **MR ROBOT assistant** — streaming text chat, browser speech recognition
  and synthesis (en/fr/ar/ar-DZ), destination-aware context, honest
  live/offline indicator. Offline FAQ fallback always works.
- **Creative Lab** — live image generation when a provider is configured;
  otherwise a clearly labelled unavailable state with original procedural
  SVG artwork (nothing faked).
- **Transcription drawer** — record or upload short audio; server
  transcription when configured, honest fallback otherwise.
- Fully localized DOM portfolio underneath the 3D world at every width:
  English, French, Arabic (RTL), Algerian Darija.

## Tech stack

React 19 · TypeScript 5.6 · Vite 8 · Three.js (R3F) · Zustand · Lucide ·
Cloudflare Pages Functions (`functions/api/`) · Gemini API (server-side only)

## Run locally

```bash
npm install
npm run dev        # SPA on http://localhost:5173
npm run build      # production build → dist/
npm run preview    # serve the production build
```

> The `/api/*` AI endpoints only run when deployed to Cloudflare Pages
> with a server-side `GEMINI_API_KEY`. Locally the site runs in honest
> offline mode (FAQ assistant, procedural artwork). See
> [docs/AI-PROVIDERS.md](docs/AI-PROVIDERS.md) and
> [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## Deployment (Cloudflare Pages, free tier)

Git-connected Pages builds on every push:

- Build command: `npm run build`
- Build output directory: `dist`
- Secrets (Pages dashboard only, never in code): `GEMINI_API_KEY`
  (+ optional model/rate-limit variables — see `.env.example`)

Full runbook: [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## Contact

- Email: Salimsamet00@gmail.com
- WhatsApp: +213 669 989 786
- GitHub: https://github.com/Mrrobot-rx
- LinkedIn: https://www.linkedin.com/in/salim-samet-ai

---

Built with React, Three.js, and Cloudflare Pages. No paid services.
