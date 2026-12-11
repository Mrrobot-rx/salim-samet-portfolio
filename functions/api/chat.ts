/**
 * /api/chat — Mr Robot live endpoint (Cloudflare Pages Function).
 *
 * INERT UNTIL DEPLOYED: this file only takes effect when the owner
 * publishes the site to Cloudflare Pages with the secrets below set in
 * the Pages dashboard (Settings → Environment variables). Nothing here
 * runs during local development or the static preview.
 *
 * Required secret (one of):
 *   GEMINI_API_KEY        — Google AI Studio key (free tier exists;
 *                           free-tier requests may be used to improve
 *                           Google products — see docs/…)
 * Optional:
 *   GEMINI_CHAT_MODEL     — defaults to gemini-3.5-flash-lite (verified
 *                           against Google's model catalogue, Dec 2026;
 *                           gemini-2.5-flash-lite still served as legacy)
 *   CHAT_RATE_LIMIT       — requests per minute per IP (default 10)
 *
 * The handler validates input, rate-limits per IP (in-memory; resets on
 * cold start — acceptable for a portfolio), forwards to the Gemini REST
 * `streamGenerateContent` SSE endpoint, and streams OpenAI-style
 * `data:` frames back so the frontend adapter stays provider-agnostic.
 * The system prompt identifies Mr Robot as an AI assistant (never as
 * Salim), restricts answers to the verified facts, and honours the
 * visitor's current-destination focus sent by the frontend adapter.
 */

interface Env {
  GEMINI_API_KEY?: string;
  GEMINI_CHAT_MODEL?: string;
  CHAT_RATE_LIMIT?: string;
}

const MAX_MESSAGE_CHARS = 1200;
const MAX_HISTORY_ITEMS = 10;
const MAX_HISTORY_CHARS = 6000;
const MAX_FOCUS_CHARS = 240;
const UPSTREAM_TIMEOUT_MS = 30000;
const SUPPORTED_LOCALES = new Set(['en', 'fr', 'ar', 'ar-DZ']);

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

interface ChatBody {
  probe?: boolean;
  message?: unknown;
  locale?: unknown;
  history?: unknown;
  context?: { destinationId?: unknown; focus?: unknown };
}

function knowledgeContext(): string {
  // Keep in sync with src/assistant/knowledge.ts buildKnowledgeContext().
  // Duplicated here because Pages Functions cannot import app source.
  return [
    'You are Mr Robot, an AI assistant (not Salim himself) guiding visitors through Salim Samet\'s digital portfolio (Algeria).',
    'Answer ONLY from these verified facts; never invent experience, clients, metrics, or credentials. If unsure, say so and point to the contact section.',
    'Identify as an AI assistant when asked who you are; never present yourself as Salim.',
    'Title: IT Support & Digital Solutions | AI & Workflow Automation | Digital Creativity (7+ years hands-on troubleshooting).',
    'Email: Salimsamet00@gmail.com; WhatsApp: +213669989786; GitHub: https://github.com/Mrrobot-rx; LinkedIn: https://www.linkedin.com/in/salim-samet-ai',
    'Experience: Administrative Secretary Assistant, Military Hospital Project, Staoueli Algiers (May 2023–Jan 2024); Computer Troubleshooting & Repair Specialist, self-employed (2017–present).',
    'Education: Baccalaureate Foreign Languages (2019, completed); First-year Law Larbi Tebessi (2019–2020, not completed); Software Engineering, Yancheng Teachers University China (2020–2022, degree not completed).',
    'Certificates: OpenAI Academy AI Foundations (2026-07-22); Microsoft Introduction to Prompt Engineering with GitHub Copilot (2026-04-13).',
    'Languages: Arabic native, Algerian Darija native, English B2, French B1, German A1.',
    'Projects: GOABROAD AI (concept), NUTRIVOX (concept/research), IT SUPPORT & DIGITAL SOLUTIONS (active service), DIGITAL CREATIVITY (active freelance).',
  ].join('\n');
}

export async function onRequestPost(context: { request: Request; env: Env }): Promise<Response> {
  const { request, env } = context;

  const limit = Number.parseInt(env.CHAT_RATE_LIMIT ?? '10', 10) || 10;
  if (rateLimited(request, limit)) {
    return json({ error: 'rate_limited' }, 429);
  }

  let body: ChatBody;
  try {
    body = (await request.json()) as ChatBody;
  } catch {
    return json({ error: 'invalid_json' }, 400);
  }

  if (body.probe === true) {
    return json({ ok: Boolean(env.GEMINI_API_KEY) });
  }

  if (!env.GEMINI_API_KEY) {
    return json({ error: 'not_configured' }, 503);
  }

  const message = typeof body.message === 'string' ? body.message.trim() : '';
  if (!message || message.length > MAX_MESSAGE_CHARS) {
    return json({ error: 'invalid_message' }, 400);
  }
  const locale = typeof body.locale === 'string' && SUPPORTED_LOCALES.has(body.locale) ? body.locale : 'en';

  const history: { role: string; content: string }[] = [];
  if (Array.isArray(body.history)) {
    let chars = 0;
    for (const item of body.history.slice(-MAX_HISTORY_ITEMS)) {
      const entry = item as { role?: unknown; content?: unknown };
      if (
        typeof entry?.content === 'string' &&
        (entry.role === 'user' || entry.role === 'assistant') &&
        chars + entry.content.length <= MAX_HISTORY_CHARS
      ) {
        history.push({ role: entry.role, content: entry.content });
        chars += entry.content.length;
      }
    }
  }

  // Visitor's current destination focus (frontend adapter resolves it);
  // sanitized and length-capped — never trusted verbatim beyond that.
  const rawFocus =
    body.context && typeof body.context.focus === 'string' ? body.context.focus.trim() : '';
  const focus = rawFocus.slice(0, MAX_FOCUS_CHARS);

  const model = env.GEMINI_CHAT_MODEL || 'gemini-3.5-flash-lite';
  const contents = [
    ...history.map((h) => ({
      role: h.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: h.content }],
    })),
    { role: 'user', parts: [{ text: message }] },
  ];

  const systemText = [
    knowledgeContext(),
    `Reply in locale: ${locale}.`,
    focus ? `The visitor is currently exploring: ${focus}. Favour answers relevant to that area when the question is general.` : '',
  ]
    .filter(Boolean)
    .join('\n');

  let upstream: Response;
  try {
    upstream = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': env.GEMINI_API_KEY,
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemText }] },
          contents,
          generationConfig: { maxOutputTokens: 600, temperature: 0.4 },
        }),
        signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
      },
    );
  } catch {
    return json({ error: 'upstream_unavailable' }, 502);
  }

  if (!upstream.ok || !upstream.body) {
    return json({ error: 'upstream_unavailable' }, 502);
  }

  // Translate Gemini SSE → OpenAI-style frames the frontend adapter parses.
  const encoder = new TextEncoder();
  const decoder = new TextDecoder();
  let buffer = '';
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const reader = upstream.body!.getReader();
      const pushDelta = (text: string) => {
        const frame = { choices: [{ delta: { content: text } }] };
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(frame)}\n\n`));
      };
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const frames = buffer.split('\n\n');
        buffer = frames.pop() ?? '';
        for (const frame of frames) {
          for (const line of frame.split('\n')) {
            if (!line.startsWith('data:')) continue;
            try {
              const parsed = JSON.parse(line.slice(5).trim()) as {
                candidates?: { content?: { parts?: { text?: string }[] } }[];
              };
              const text = parsed.candidates?.[0]?.content?.parts
                ?.map((part) => part.text ?? '')
                .join('');
              if (text) pushDelta(text);
            } catch {
              // Skip keep-alive/malformed frames.
            }
          }
        }
      }
      controller.enqueue(encoder.encode('data: [DONE]\n\n'));
      controller.close();
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    },
  });
}
