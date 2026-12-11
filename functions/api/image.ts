/**
 * /api/image — Creative Lab live generation (Cloudflare Pages Function).
 *
 * INERT UNTIL DEPLOYED AND CONFIGURED: only takes effect when the owner
 * publishes to Cloudflare Pages with GEMINI_API_KEY set in the Pages
 * dashboard. The probe reports `{ ok: false, reason: 'not_configured' }`
 * until then, so the studio shows its honest unavailable state.
 *
 * Required secret:
 *   GEMINI_API_KEY        — Google AI Studio key (same key as /api/chat)
 * Optional:
 *   GEMINI_IMAGE_MODEL    — defaults to gemini-3.1-flash-lite-image
 *                           ("Nano Banana 2 Lite", verified Dec 2026 —
 *                           fastest/cheapest image model in the catalogue;
 *                           gemini-2.5-flash-image / imagen-4.0-generate
 *                           remain valid alternatives if set explicitly)
 *   GEMINI_IMAGE_FALLBACK_MODEL
 *                         — tried when the primary model is reported
 *                           unavailable (404 / unsupported). Defaults to
 *                           gemini-2.5-flash-image only while the primary
 *                           is the built-in default; an explicitly set
 *                           GEMINI_IMAGE_MODEL is respected strictly
 *                           unless this is set too.
 *   IMAGE_RATE_LIMIT      — requests per minute per IP (default 3)
 *
 * The handler validates the prompt (max 500 chars), rate-limits per IP,
 * calls Gemini `generateContent` with `responseModalities: [Image]`, and
 * returns ONE base64 data URL. Generated images are never stored
 * server-side — they exist only in the visitor's browser session.
 *
 * Failure handling (hardened): upstream failures are classified into
 * stable codes — auth (bad/disabled key), rate_limited (429/quota),
 * invalid_request, model_unavailable, upstream_unavailable, network —
 * instead of one blanket error, so the UI can show an accurate message
 * and suggest the right next step. Transient failures (network, timeout,
 * 429, 5xx) are retried once per model within an overall deadline, and a
 * model reported unavailable falls through to the fallback model.
 * Responses carry `{ error, message, retryable, upstreamStatus }`; the
 * message is our own short string, never upstream body text or key data.
 */

interface Env {
  GEMINI_API_KEY?: string;
  GEMINI_IMAGE_MODEL?: string;
  GEMINI_IMAGE_FALLBACK_MODEL?: string;
  IMAGE_RATE_LIMIT?: string;
}

const MAX_PROMPT_CHARS = 500;
const UPSTREAM_TIMEOUT_MS = 26_000;
const OVERALL_DEADLINE_MS = 55_000;
const MAX_ATTEMPTS_PER_MODEL = 2;
const RETRY_DELAY_MS = 800;
const DEFAULT_MODEL = 'gemini-3.1-flash-lite-image';
const DEFAULT_FALLBACK_MODEL = 'gemini-2.5-flash-image';

const STYLE_GUIDANCE: Record<string, string> = {
  cosmic: 'deep-space cosmic scene, teal and lime holographic glow, cinematic',
  circuit: 'glowing circuit-board landscape, electric teal traces on dark substrate, macro detail',
  minimal: 'minimalist flat composition, generous negative space, muted teal palette',
  vibrant: 'vibrant saturated digital art, high contrast, energetic orange and lime accents',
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

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

type ImageErrorCode =
  | 'rate_limited'
  | 'auth'
  | 'invalid_request'
  | 'model_unavailable'
  | 'upstream_unavailable'
  | 'no_image_returned';

interface UpstreamFailure {
  code: ImageErrorCode;
  retryable: boolean;
  upstreamStatus: number;
  message: string;
}

function failureResponse(failure: UpstreamFailure): Response {
  const status = failure.code === 'rate_limited' ? 429 : 502;
  return json(
    {
      error: failure.code,
      message: failure.message,
      retryable: failure.retryable,
      upstreamStatus: failure.upstreamStatus,
    },
    status,
  );
}

function classifyUpstream(status: number, bodyText: string): UpstreamFailure {
  const lower = bodyText.slice(0, 400).toLowerCase();
  if (status === 429) {
    return {
      code: 'rate_limited',
      retryable: true,
      upstreamStatus: status,
      message: 'Image provider rate limit or quota exhausted',
    };
  }
  if (
    status === 401 ||
    status === 403 ||
    lower.includes('api key') ||
    lower.includes('api_key') ||
    lower.includes('unauthenticated') ||
    lower.includes('permission denied')
  ) {
    return {
      code: 'auth',
      retryable: false,
      upstreamStatus: status,
      message: 'Image provider rejected the server credentials',
    };
  }
  if (
    status === 404 ||
    (lower.includes('model') &&
      (lower.includes('not found') ||
        lower.includes('not supported') ||
        lower.includes('does not exist')))
  ) {
    return {
      code: 'model_unavailable',
      retryable: false,
      upstreamStatus: status,
      message: 'Configured image model is unavailable',
    };
  }
  if (status >= 500) {
    return {
      code: 'upstream_unavailable',
      retryable: true,
      upstreamStatus: status,
      message: 'Image provider error',
    };
  }
  return {
    code: 'invalid_request',
    retryable: false,
    upstreamStatus: status,
    message: 'Image provider rejected the request',
  };
}

function retryDelayMs(upstream: Response): number {
  const raw = upstream.headers.get('retry-after');
  const seconds = raw ? Number.parseInt(raw, 10) : NaN;
  if (Number.isFinite(seconds) && seconds > 0) {
    return Math.min(seconds * 1000, 5000);
  }
  return RETRY_DELAY_MS;
}

function modelCandidates(env: Env): string[] {
  const primary = env.GEMINI_IMAGE_MODEL?.trim() || DEFAULT_MODEL;
  const explicitFallback = env.GEMINI_IMAGE_FALLBACK_MODEL?.trim();
  const fallback =
    explicitFallback || (!env.GEMINI_IMAGE_MODEL?.trim() ? DEFAULT_FALLBACK_MODEL : '');
  return fallback && fallback !== primary ? [primary, fallback] : [primary];
}

interface ImageBody {
  probe?: boolean;
  prompt?: unknown;
  style?: unknown;
}

interface GeminiImagePayload {
  candidates?: {
    content?: {
      parts?: { text?: string; inlineData?: { mimeType?: string; data?: string } }[];
    };
  }[];
}

export async function onRequestPost(context: { request: Request; env: Env }): Promise<Response> {
  const { request, env } = context;

  let body: ImageBody;
  try {
    body = (await request.json()) as ImageBody;
  } catch {
    return json({ error: 'invalid_json' }, 400);
  }

  // Probes are answered before rate limiting so health checks and studio
  // mounts never burn the visitor's generation quota.
  if (body.probe === true) {
    return env.GEMINI_API_KEY
      ? json({ ok: true })
      : json({ ok: false, reason: 'not_configured' });
  }

  const limit = Number.parseInt(env.IMAGE_RATE_LIMIT ?? '3', 10) || 3;
  if (rateLimited(request, limit)) {
    return json(
      { error: 'rate_limited', message: 'Too many requests', retryable: true, upstreamStatus: 0 },
      429,
    );
  }

  if (!env.GEMINI_API_KEY) {
    return json({ error: 'not_configured' }, 503);
  }

  const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : '';
  if (!prompt || prompt.length > MAX_PROMPT_CHARS) {
    return json({ error: 'invalid_prompt' }, 400);
  }

  const styleKey = typeof body.style === 'string' ? body.style : '';
  const guidance = STYLE_GUIDANCE[styleKey] ?? STYLE_GUIDANCE.cosmic;
  const fullPrompt = `${prompt}. Style: ${guidance}. No text, no watermark.`;

  const apiKey = env.GEMINI_API_KEY;
  const deadline = Date.now() + OVERALL_DEADLINE_MS;
  const hasTime = () => Date.now() < deadline - 1500;
  let lastFailure: UpstreamFailure = {
    code: 'upstream_unavailable',
    retryable: true,
    upstreamStatus: 0,
    message: 'Image provider unavailable',
  };

  modelLoop: for (const model of modelCandidates(env)) {
    for (let attempt = 1; attempt <= MAX_ATTEMPTS_PER_MODEL; attempt++) {
      if (!hasTime()) break modelLoop;

      let upstream: Response;
      try {
        upstream = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-goog-api-key': apiKey,
            },
            body: JSON.stringify({
              contents: [{ parts: [{ text: fullPrompt }] }],
              generationConfig: { responseModalities: ['Image'] },
            }),
            signal: AbortSignal.timeout(Math.min(UPSTREAM_TIMEOUT_MS, deadline - Date.now())),
          },
        );
      } catch {
        lastFailure = {
          code: 'upstream_unavailable',
          retryable: true,
          upstreamStatus: 0,
          message: 'Image provider unreachable or timed out',
        };
        if (attempt < MAX_ATTEMPTS_PER_MODEL && hasTime()) {
          await sleep(RETRY_DELAY_MS);
          continue;
        }
        break;
      }

      if (!upstream.ok) {
        const text = await upstream.text().catch(() => '');
        const failure = classifyUpstream(upstream.status, text);
        lastFailure = failure;
        if (failure.code === 'auth') {
          // Same server key is used for every model — retrying or falling
          // back would just repeat the rejected credential.
          return failureResponse(failure);
        }
        if (failure.code === 'model_unavailable') {
          break; // Try the fallback model, if any.
        }
        if (!failure.retryable || attempt >= MAX_ATTEMPTS_PER_MODEL) break;
        const wait = retryDelayMs(upstream);
        if (Date.now() + wait >= deadline) break modelLoop;
        await sleep(wait);
        continue;
      }

      let payload: GeminiImagePayload;
      try {
        payload = (await upstream.json()) as GeminiImagePayload;
      } catch {
        lastFailure = {
          code: 'upstream_unavailable',
          retryable: true,
          upstreamStatus: upstream.status,
          message: 'Image provider returned an unreadable response',
        };
        if (attempt < MAX_ATTEMPTS_PER_MODEL && hasTime()) {
          await sleep(RETRY_DELAY_MS);
          continue;
        }
        break;
      }

      const parts = payload.candidates?.[0]?.content?.parts ?? [];
      const imagePart = parts.find((p) => p.inlineData?.data);
      const mime = imagePart?.inlineData?.mimeType;
      const data = imagePart?.inlineData?.data;
      if (!data || !mime || !mime.startsWith('image/')) {
        // E.g. a text-only refusal. Another model may still answer with
        // an image, so fall through instead of retrying identically.
        lastFailure = {
          code: 'no_image_returned',
          retryable: false,
          upstreamStatus: upstream.status,
          message: 'Image provider returned no image',
        };
        break;
      }

      return json({ image: `data:${mime};base64,${data}`, prompt, model });
    }
  }

  return failureResponse(lastFailure);
}
