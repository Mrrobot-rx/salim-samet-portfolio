# AI Providers — Mr Robot, Creative Lab, Transcription (Phase 3)

How the intelligent-universe features are wired, what is live vs offline,
what is free, and exactly how the owner connects credentials. **Nothing is
deployed by this document; no billing is activated by code.**

## Architecture (provider-independent)

```
Browser (React)                      Cloudflare Pages Function          Google Gemini API
─────────────                        ─────────────────────────          ─────────────────
src/assistant/provider.ts   ──▶     functions/api/chat.ts        ──▶   gemini-3.5-flash-lite
  streamAssistantReply()            POST /api/chat (SSE stream)        :streamGenerateContent
  probeCapability('chat')

src/assistant/provider.ts   ──▶     functions/api/image.ts       ──▶   gemini-3.1-flash-lite-image
  generateImage()                   POST /api/image (JSON)             :generateContent [Image]

src/assistant/provider.ts   ──▶     functions/api/transcribe.ts  ──▶   gemini-transcribe-1
  transcribeAudio()                 POST /api/transcribe (JSON)        :generateContent
```

- The frontend **never** holds an API key. Keys live only in the
  Cloudflare Pages secret store.
- Each endpoint answers a `{ probe: true }` POST with `{ ok: boolean }`.
  The frontend probes once and caches: `ok:false` (or any failure) means
  the capability is **unavailable** and the UI falls back honestly:
  - chat → localized offline FAQ (`src/assistant/knowledge.ts`)
  - image → labelled unavailable state + procedural SVG gallery
  - transcribe → labelled unavailable state + live browser speech in chat
- Model IDs were verified against Google's model catalogue page on
  2026-12-11 (`https://aistudio.google.com/docs/models`):
  - chat default: `gemini-3.5-flash-lite` (docs instruct migrating older
    strings to it; `gemini-2.5-flash-lite` is still served as legacy)
  - image default: `gemini-3.1-flash-lite-image` ("Nano Banana 2 Lite" —
    catalogue's fastest/cheapest image option)
  - transcribe default: `gemini-transcribe-1` (dedicated STT model;
    `gemini-3.5-transcribe` previous-gen)

## Free tier — honest limitations

- A Google AI Studio key has a **free tier with per-model rate limits**
  (requests/min and requests/day). It is **not unlimited**. When a limit
  is hit, upstream returns an error and the portfolio degrades gracefully
  (chat → offline FAQ; image/transcribe → labelled error state).
- Free-tier data may be used by Google to improve its products. Suitable
  for this public portfolio demos; do not send private/confidential data.
- No paid plan is required or activated by this code. All rate limits
  below are ours (per-IP, in-memory per function instance — they reset on
  cold start, which is acceptable for a portfolio).

| Endpoint | Our rate limit (default) | Input caps |
|---|---|---|
| `POST /api/chat` | 10 req/min/IP (`CHAT_RATE_LIMIT`) | message ≤1200 chars, history ≤10 items/6000 chars |
| `POST /api/image` | 3 req/min/IP (`IMAGE_RATE_LIMIT`) | prompt ≤500 chars |
| `POST /api/transcribe` | 5 req/min/IP (`TRANSCRIBE_RATE_LIMIT`) | audio ≈2 MB base64, audio/video MIME only |

## Security review

- **Secrets server-side only.** `GEMINI_API_KEY` is read from function
  env; never `VITE_*`, never in the bundle. `.env.example` contains empty
  placeholders only.
- **Validation on every endpoint:** JSON parse guard, type checks,
  length caps, locale allow-list (`en`, `fr`, `ar`, `ar-DZ`), history
  sanitization (role allow-list + char budget).
- **Rate limiting** per IP (`cf-connecting-ip`) on all three endpoints.
- **Timeouts** on every upstream call (30s chat, 45s image, 40s
  transcribe) via `AbortSignal.timeout`; failures surface as honest 502s,
  never silent fake success.
- **No storage:** generated images and audio are proxied, never written
  to disk or logged. Transcripts/images exist only in the visitor's
  browser session.
- **Prompt hygiene:** the chat system prompt restricts Mr Robot to
  verified portfolio facts, requires it to identify as an AI assistant
  (never as Salim), and caps the visitor-supplied destination-focus
  string at 240 chars.
- **Voice privacy:** browser speech recognition is user-initiated only
  (mic button); nothing records automatically. The transcription recorder
  is also explicit (Record button) and stops tracks on completion/close.

## Voice (browser fallback — always labelled)

Live voice is **browser Web Speech**, not a cloud voice model:

- Recognition: `SpeechRecognition`/`webkitSpeechRecognition`, lang per UI
  locale (`en-US`, `fr-FR`, `ar-SA`, `ar-DZ`). Chrome/Android support it;
  Safari/Firefox vary — the mic button disables with a localized
  "not supported" message where unavailable.
- Synthesis: `speechSynthesis` with a locale-matched voice when present.
- **Interrupt:** starting a new text/voice turn cancels current speech.
- **Mute:** header toggle(`Volume2`/`VolumeX`) mutes spoken replies and
  cancels any current speech immediately. Manual per-message "Listen"
  buttons remain under visitor control.
- The 3D robot mirrors real states only: listening animation iff the mic
  is actually recording (`robotAnimation.listening`), thinking while a
  reply streams, speaking colours while TTS plays.

Gemini Live API (real-time voice) exists, but requires a WebSocket
session with the key behind a token-minting endpoint and careful quota
handling. It is **not** wired in Phase 3 — browser voice remains the
labelled fallback until a verified free real-time configuration exists.

## Connecting credentials (owner steps — not done for you)

1. Create a free key at Google AI Studio (aistudio.google.com → API keys).
   Accept that free-tier requests may be used to improve Google products.
2. Deploy the site to Cloudflare Pages (owner-approved step).
3. In Pages → Settings → Environment variables (Production), add:
   - `GEMINI_API_KEY` = your key (secret)
   - optionally `GEMINI_CHAT_MODEL`, `GEMINI_IMAGE_MODEL`,
     `GEMINI_TRANSCRIBE_MODEL` and the `*_RATE_LIMIT` values (defaults in
     `.env.example` are fine).
4. Redeploy. Mr Robot's badge switches to "Live AI connected"
   automatically; Creative Lab generation enables; the transcription
   drawer enables.
5. Watch AI Studio usage/quota. If the free tier is exhausted, the site
   degrades to offline mode — nothing breaks and nothing is faked.

Local development without deployment: `npm run dev` serves the SPA only;
`/api/*` returns the SPA fallback / 404, probes fail, and every surface
runs in its honest offline/unavailable state. That is by design.
