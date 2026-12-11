# Final Execution Checklist — d1e5390 → production prep

Started 2026-12-11 from `d1e5390` on `feat/digital-world-p3`. Checkpoint tag:
`checkpoint/pre-final-d1e5390`.

## Stage 0 — Protect
- [x] Branch/tree/commit verified; tag created; no reset/rewrite.

## Stage 1 — Professional portfolio
- [ ] 1.1 Lab: contribution/honest-status/i18n category labels; deep-linkable case study via `#lab?case=proj-id` hash sync.
- [ ] 1.2 Capabilities: outcome framing (keep truthful proficiency bars; drop invented purple).
- [ ] 1.3 Journey: dates follow UI locale (fix `en-US` hardcode).
- [ ] 1.4 Knowledge: locale dates; certificates only (no fake downloads — none exist in repo).
- [ ] 1.5 Contact: localize subject options; email left untouched pending owner confirmation.

## Stage 2 — Digital World
- [ ] Creative Dimension href `#mindset` → creative studio anchor inside Lab (distinct purpose; no new DOM section).
- [ ] Verify HUD/map/deep-link parity after change.

## Stage 3 — Mr Robot privacy
- [ ] History persistence becomes opt-in (default off); clear = wipe storage; copy explains retention.
- [ ] Voice recordings never persisted (verified: only text messages stored).

## Stage 5 — SEO
- [ ] Absolute sitemap URL in robots.txt; canonical + JSON-LD Person schema (`mainEntity`-free, verified profile URLs only); og:image absolute path kept relative-SPA-safe (no invented domain).

## Stage 6/7 — Mobile/a11y/perf
- [ ] Locale-aware dates; RTL review of new strings; bundle measured after build.

## Stage 8/9 — Verification
- [ ] `npx tsc -b`, `npm run lint`, `npm run build`; Vite dev server for owner device review (no screenshots possible in Termux).

## Stage 10/11 — Deploy gates (owner action required)
- [ ] Confirm public email (brief vs profile conflict).
- [ ] Confirm GitHub remote/Pages project; Production `GEMINI_API_KEY` probe.
- [ ] No push/deploy from Termux (Wrangler cannot run on Android arm64).
