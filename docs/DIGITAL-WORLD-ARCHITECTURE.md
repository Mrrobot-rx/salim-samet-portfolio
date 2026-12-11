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

## Phase status

- **P0** stability/real functionality — done (tag `p0-complete`).
- **P1** visual rebuild (this document) — done, pending on-device look.
- **P2** interactive 3D world + real streaming Mr Robot — needs approval.
- **P3** Creative Lab, case-study routes, self-hosted fonts — needs approval.
- **P4** experiments (read-only MCP, visual search, n8n) — needs approval.
