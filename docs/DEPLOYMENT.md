# Deployment — Cloudflare Pages (Phase 4)

Production launch runbook for **SALIM SAMET — THE DIGITAL WORLD**.
Hosting: **Cloudflare Pages + Pages Functions** (free tier, $0, no card).
The Pages project is **connected to this GitHub repo**: pushing to the
production branch triggers an automatic build + deploy. The Wrangler CLI
cannot run on Android Termux (workerd has no Android/arm64 package), so
the Git-connected flow is the only deploy path from this device — the
Wrangler commands below are kept for a desktop machine only.

## Build settings (Pages dashboard, Git-connected mode)

- Build command: `npm run build`
- Build output directory: `dist`
- Node version: 24 (matches local `node --version` v24.x)
- Root directory: repo root

Make sure the connected **production branch** is the branch you push
releases to, and that Preview deployments don't shadow production URLs
when checking live-AI behaviour.

`wrangler.toml` already declares `name = "salim-samet"` and
`pages_build_output_dir = "dist"`. `functions/api/{chat,image,transcribe}.ts`
ship with the Pages project automatically; `public/_redirects` provides
the SPA fallback and `public/_headers` the security headers.

## Deploy steps (Git-connected Pages — the live path)

```bash
# 1. Local checks (Termux-safe: typecheck + lint + build)
npx tsc -b && npm run build && npm run lint

# 2. Commit and push; Pages builds and deploys automatically
git add -A && git commit -m "..."
git push origin <production-branch>

# 3. Watch the deployment in Dashboard → Deployments, then verify below
```

### Desktop-only alternative (Wrangler CLI)

Works on a machine with workerd support — **never from Termux**
(Android arm64 has no workerd package):

```bash
npx wrangler login    # one-time browser OAuth
npm run build
npx wrangler pages deploy dist --project-name salim-samet
```

## Environment variables (configure in the dashboard)

Cloudflare Dashboard → Workers & Pages → `salim-samet` → Settings →
Environment variables → **Production**. **Never commit these.**

| Variable | Required for | Notes |
|---|---|---|
| `GEMINI_API_KEY` | live chat, image, transcribe | Google AI Studio free key. Without it the site runs honestly offline (FAQ/placeholder states). |
| `GEMINI_CHAT_MODEL` | optional | defaults `gemini-3.5-flash-lite` |
| `GEMINI_IMAGE_MODEL` | optional | defaults `gemini-3.1-flash-lite-image` |
| `GEMINI_IMAGE_FALLBACK_MODEL` | optional | tried when the primary image model is unavailable; defaults to `gemini-2.5-flash-image` only while the primary is the built-in default (an explicit `GEMINI_IMAGE_MODEL` is respected strictly unless this is set too) |
| `GEMINI_TRANSCRIBE_MODEL` | optional | defaults `gemini-transcribe-1` |
| `CHAT_RATE_LIMIT` / `IMAGE_RATE_LIMIT` / `TRANSCRIBE_RATE_LIMIT` | optional | defaults 10 / 3 / 5 per minute per IP |

After changing variables: **Deployments → ⋯ → Redeploy** (functions need
a new deployment to pick up env changes).

> **HTTP 503 `not_configured` from `/api/image` means the running
> Production deployment cannot see `GEMINI_API_KEY`.** The usual causes:
> (1) the variable was added under **Preview** scope only — production
> deployments read Production variables; (2) exact name typo (must be
> `GEMINI_API_KEY`); (3) the variable was created but never redeployed,
> so the live deployment still predates it. Fix: set it for Production,
> then Redeploy, then re-probe `/api/image` with `{"probe":true}`.

## Post-deploy verification checklist

Open the real `https://<project>.pages.dev` URL and check:

- [ ] Homepage loads; bootloader plays once and can be skipped/replayed
- [ ] Hero ENTER THE WORLD opens the 3D station; ESC returns
- [ ] Joystick + camera slider work on the phone; HUD doesn't overlap
- [ ] All 8 destinations open from map, HUD, and DOM links
- [ ] Language switch EN/FR/CAR/Darija; Arabic layout is RTL and correct
- [ ] Mr Robot opens from the floating pill; badge shows the truth:
      `Live AI connected` only with a key, otherwise offline FAQ answers
- [ ] Voice buttons enable/disable gracefully (mic works on HTTPS)
- [ ] Creative Lab shows generation controls only when configured
- [ ] Creative Lab failures show specific copy (rate-limited / model
      unavailable / provider error), not one generic message; a 503
      `not_configured` means Production can't see `GEMINI_API_KEY`
      (check scope + redeploy — see env section above)
- [ ] Contact mailto/WhatsApp/GitHub/LinkedIn open the right targets
- [ ] `curl -i https://<project>.pages.dev/api/chat -X POST -d '{"probe":true}'`
      returns `{ "ok": true }` with a key, `{ "ok": false }` without
- [ ] Page source: no `GEMINI` key anywhere (view-source search)

## Custom domain (optional, later)

If you own a domain: Pages project → Custom domains → Set up a domain →
follow the DNS steps (Cloudflare adds the records). Then update
`public/sitemap.xml` host + any canonical/OG absolute URLs to the real
domain and redeploy. Do not invent a domain before the `pages.dev`
deploy exists.

## Rollback

- Pages keeps every deployment: Dashboard → Deployments → ⋯ → Rollback to
  this deployment (instant, no rebuild).
- Code rollback: `git revert <sha>` or deploy an older commit:
  `git checkout <sha> -- .` is destructive — prefer
  `npx wrangler pages deploy` from a checked-out tag in a copy/worktree,
  or simply redeploy the previous good commit from the branch.
- The live-AI surface can be disabled instantly by (a) removing
  `GEMINI_API_KEY` + redeploy (site degrades to honest offline mode), or
  (b) lowering rate-limit variables.

## Future updates

```bash
git add -A && git commit -m "..."
npm run build && npx wrangler pages deploy dist --project-name salim-samet
```

Free-tier notes: Pages free tier is generous; Gemini free tier has
per-model daily/minute quotas — when exhausted, endpoints return honest
errors and the UI falls back. No billing is activated by any of this.
