/**
 * /api/transcribe — recorded-audio transcription (Cloudflare Pages Function).
 *
 * INERT UNTIL DEPLOYED AND CONFIGURED: only takes effect when the owner
 * publishes to Cloudflare Pages with GEMINI_API_KEY set. The probe reports
 * `{ ok: false }` until then, and the UI points visitors to live browser
 * speech recognition instead.
 *
 * Required secret:
 *   GEMINI_API_KEY          — Google AI Studio key (same key as /api/chat)
 * Optional:
 *   GEMINI_TRANSCRIBE_MODEL — defaults to gemini-transcribe-1 (dedicated
 *                             speech-to-text model, verified Dec 2026;
 *                             gemini-3.5-transcribe is the previous-gen
 *                             alternative if set explicitly)
 *   TRANSCRIBE_RATE_LIMIT   — requests per minute per IP (default 5)
 *
 * Privacy: audio arrives as a small base64 data URL, is forwarded to the
 * transcription model, and is NEVER stored or logged here. Uploads are
 * size-capped (~2 MB of audio) and MIME-checked; only short clips are
 * supported by design.
 */

interface Env {
  GEMINI_API_KEY?: string;
  GEMINI_TRANSCRIBE_MODEL?: string;
  TRANSCRIBE_RATE_LIMIT?: string;
}

const MAX_AUDIO_BASE64_CHARS = 2_800_000; // ≈ 2 MB binary
const UPSTREAM_TIMEOUT_MS = 40000;
const SUPPORTED_LOCALES = new Set(['en', 'fr', 'ar', 'ar-DZ']);
const LOCALE_HINTS: Record<string, string> = {
  en: 'English',
  fr: 'French',
  ar: 'Arabic',
  'ar-DZ': 'Algerian Darija (Arabic dialect)',
};

const hits = new Map<string, number[]>();

function rateLimited(request: Request, limitPerMin: number): boolean {
  const ip = request.headers.get('cf-connecting-ip') ?? 'unknown';
  const now = Date.now();
  const windowMs = 60_000;
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < windowMs);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > limitPerMin;
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

interface TranscribeBody {
  probe?: boolean;
  audio?: unknown;
  locale?: unknown;
}

export async function onRequestPost(context: { request: Request; env: Env }): Promise<Response> {
  const { request, env } = context;

  const limit = Number.parseInt(env.TRANSCRIBE_RATE_LIMIT ?? '5', 10) || 5;
  if (rateLimited(request, limit)) {
    return json({ error: 'rate_limited' }, 429);
  }

  let body: TranscribeBody;
  try {
    body = (await request.json()) as TranscribeBody;
  } catch {
    return json({ error: 'invalid_json' }, 400);
  }

  if (body.probe === true) {
    return json({ ok: Boolean(env.GEMINI_API_KEY) });
  }

  if (!env.GEMINI_API_KEY) {
    return json({ error: 'not_configured' }, 503);
  }

  const audio = typeof body.audio === 'string' ? body.audio : '';
  const match = /^data:([^;,]+);base64,(.+)$/s.exec(audio);
  if (!match || match[2].length > MAX_AUDIO_BASE64_CHARS) {
    return json({ error: 'invalid_audio' }, 400);
  }
  const mimeType = match[1];
  if (!/^(audio|video)\//.test(mimeType)) {
    return json({ error: 'invalid_audio' }, 400);
  }
  const locale = typeof body.locale === 'string' && SUPPORTED_LOCALES.has(body.locale) ? body.locale : 'en';

  const model = env.GEMINI_TRANSCRIBE_MODEL || 'gemini-transcribe-1';

  let upstream: Response;
  try {
    upstream = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': env.GEMINI_API_KEY,
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `Transcribe this audio exactly as spoken. The speaker is using ${LOCALE_HINTS[locale] ?? 'English'}. Return only the transcript text, nothing else.`,
                },
                { inlineData: { mimeType, data: match[2] } },
              ],
            },
          ],
        }),
        signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
      },
    );
  } catch {
    return json({ error: 'upstream_unavailable' }, 502);
  }

  if (!upstream.ok) {
    return json({ error: 'upstream_unavailable' }, 502);
  }

  let payload: {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  try {
    payload = (await upstream.json()) as typeof payload;
  } catch {
    return json({ error: 'upstream_unavailable' }, 502);
  }

  const transcript = (payload.candidates?.[0]?.content?.parts ?? [])
    .map((p) => p.text ?? '')
    .join('')
    .trim();

  return json({ transcript });
}
