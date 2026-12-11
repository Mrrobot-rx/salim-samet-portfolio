# Deployment — Cloudflare Pages (Phase 4)

Production launch runbook for **SALIM SAMET — THE DIGITAL WORLD**.
Hosting: **Cloudflare Pages + Pages Functions** (free tier, $0, no card).
This repo has **no git remote**, so deployment uses the Wrangler CLI
directly (Option B). If a GitHub remote is added later, Git-connected
Pages deploys (Option A) work with the same build settings.

> Status at writing: code is production-hardened and verified locally.
> **Not yet deployed** — deployment needs your one-time Cloudflare login
> (see step 2). Nothing here is claimed live until a real `*.pages.dev`
> URL exists and passes the verification checklist.

## Build settings (Pages dashboard, if using Git mode later)

- Build command: `npm run build`
- Build output directory: `dist`
- Node version: 24 (matches local `node --version` v24.x)
- Root directory: repo root

`wrangler.toml` already declares `name = "salim-samet"` and
`pages_build_output_dir = "dist"`. `functions/api/{chat,image,transcribe}.ts`
ship with the Pages project automatically; `public/_redirects` provides
the SPA fallback and `public/_headers` the security headers.

## Deploy steps (owner runs these in Termux)

```bash
# 1. From the project root, clean tree + green checks
git status            # must be clean
npx tsc -b && npm run build && npm run lint

# 2. One-time Cloudflare login (opens browser OAuth — never share
#    passwords/tokens in chat; this is Wrangler's official flow)
npx wrangler login

# 3. First deploy (creates the project, prints your *.pages.dev URL)
npx wrangler pages deploy dist --project-name salim-samet

# 4. Every later update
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
| `GEMINI_TRANSCRIBE_MODEL` | optional | defaults `gemini-transcribe-1` |
| `CHAT_RATE_LIMIT` / `IMAGE_RATE_LIMIT` / `TRANSCRIBE_RATE_LIMIT` | optional | defaults 10 / 3 / 5 per minute per IP |

After changing variables: **Deployments → ⋯ → Redeploy** (functions need
a new deployment to pick up env changes).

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
