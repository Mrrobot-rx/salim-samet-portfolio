/**
 * /api/image — Creative Lab live generation (Cloudflare Pages Function).
 *
 * INERT UNTIL DEPLOYED AND CONFIGURED: only takes effect when the owner
 * publishes to Cloudflare Pages with GEMINI_API_KEY set in the Pages
 * dashboard. The probe reports `{ ok: false }` until then, so the studio
 * shows its honest unavailable state.
 *
 * Required secret:
 *   GEMINI_API_KEY        — Google AI Studio key (same key as /api/chat)
 * Optional:
 *   GEMINI_IMAGE_MODEL    — defaults to gemini-3.1-flash-lite-image
 *                           ("Nano Banana 2 Lite", verified Dec 2026 —
 *                           fastest/cheapest image model in the catalogue;
 *                           gemini-2.5-flash-image / imagen-4.0-generate
 *                           remain valid alternatives if set explicitly)
 *   IMAGE_RATE_LIMIT      — requests per minute per IP (default 3)
 *
 * The handler validates the prompt (max 500 chars), rate-limits per IP,
 * calls Gemini `generateContent` with `responseModalities: [Image]`, and
 * returns ONE base64 data URL. Generated images are never stored
 * server-side — they exist only in the visitor's browser session.
 */

interface Env {
  GEMINI_API_KEY?: string;
  GEMINI_IMAGE_MODEL?: string;
  IMAGE_RATE_LIMIT?: string;
}

const MAX_PROMPT_CHARS = 500;
const UPSTREAM_TIMEOUT_MS = 45000;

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

interface ImageBody {
  probe?: boolean;
  prompt?: unknown;
  style?: unknown;
}

export async function onRequestPost(context: { request: Request; env: Env }): Promise<Response> {
  const { request, env } = context;

  const limit = Number.parseInt(env.IMAGE_RATE_LIMIT ?? '3', 10) || 3;
  if (rateLimited(request, limit)) {
    return json({ error: 'rate_limited' }, 429);
  }

  let body: ImageBody;
  try {
    body = (await request.json()) as ImageBody;
  } catch {
    return json({ error: 'invalid_json' }, 400);
  }

  if (body.probe === true) {
    return json({ ok: Boolean(env.GEMINI_API_KEY) });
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

  const model = env.GEMINI_IMAGE_MODEL || 'gemini-3.1-flash-lite-image';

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
          contents: [{ parts: [{ text: fullPrompt }] }],
          generationConfig: { responseModalities: ['Image'] },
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
    candidates?: { content?: { parts?: { text?: string; inlineData?: { mimeType?: string; data?: string } }[] } }[];
  };
  try {
    payload = (await upstream.json()) as typeof payload;
  } catch {
    return json({ error: 'upstream_unavailable' }, 502);
  }

  const parts = payload.candidates?.[0]?.content?.parts ?? [];
  const imagePart = parts.find((p) => p.inlineData?.data);
  const mime = imagePart?.inlineData?.mimeType;
  const data = imagePart?.inlineData?.data;
  if (!data || !mime || !mime.startsWith('image/')) {
    return json({ error: 'no_image_returned' }, 502);
  }

  return json({ image: `data:${mime};base64,${data}`, prompt });
}
