/**
 * Mr Robot provider adapter.
 *
 * Two modes, always disclosed in the UI:
 * - "live": streamed tokens from the same-origin `/api/chat` endpoint
 *   (Cloudflare Pages Function holding server-side credentials — see
 *   functions/api/chat.ts). Used only when the endpoint answers.
 * - "offline": deterministic localized FAQ from src/assistant/knowledge.ts.
 *
 * The adapter probes the endpoint once at startup. Until a real backend
 * is deployed (owner-approved), the probe fails and Mr Robot runs offline.
 * No API keys ever live in frontend code; no mode is ever faked.
 */
import type { ChatMessage } from '../types/profile';
import type { SupportedLocale } from '../locales';
import { offlineReply } from './knowledge';

export type AssistantMode = 'live' | 'offline';

export interface StreamCallbacks {
  onMode: (mode: AssistantMode) => void;
  onToken: (token: string) => void;
  onDone: (fullText: string) => void;
  onError: (error: unknown) => void;
}

export interface AssistantRequest {
  message: string;
  locale: SupportedLocale;
  history: Pick<ChatMessage, 'role' | 'content'>[];
}

const CHAT_ENDPOINT = '/api/chat';
const PROBE_TIMEOUT_MS = 3500;
const STREAM_TIMEOUT_MS = 45000;

let cachedMode: AssistantMode | null = null;
let probePromise: Promise<AssistantMode> | null = null;

/**
 * Probe once: POST a tiny ping expecting `{ ok: true }`.
 * Any non-2xx, timeout, or network error means "offline".
 */
export function probeAssistantMode(): Promise<AssistantMode> {
  if (cachedMode) return Promise.resolve(cachedMode);
  if (probePromise) return probePromise;

  probePromise = (async (): Promise<AssistantMode> => {
    try {
      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), PROBE_TIMEOUT_MS);
      const res = await fetch(CHAT_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ probe: true }),
        signal: controller.signal,
      });
      window.clearTimeout(timer);
      if (!res.ok) throw new Error(`probe ${res.status}`);
      const body = (await res.json()) as { ok?: boolean };
      cachedMode = body.ok ? 'live' : 'offline';
    } catch {
      cachedMode = 'offline';
    }
    return cachedMode;
  })();

  return probePromise;
}

/** Reset the cached probe (e.g. after a backend becomes available). */
export function resetAssistantModeCache(): void {
  cachedMode = null;
  probePromise = null;
}

function parseSseDelta(block: string): string | null {
  for (const line of block.split('\n')) {
    if (!line.startsWith('data:')) continue;
    const payload = line.slice(5).trim();
    if (payload === '[DONE]') return null;
    try {
      const parsed = JSON.parse(payload) as { choices?: { delta?: { content?: string } }[] };
      const delta = parsed.choices?.[0]?.delta?.content;
      if (typeof delta === 'string') return delta;
    } catch {
      // Ignore malformed keep-alive frames.
    }
  }
  return null;
}

/**
 * Stream a reply. In live mode tokens arrive via onToken as they stream;
 * in offline mode the full FAQ reply arrives in one chunk after a short
 * beat. Returns an AbortController so the UI can stop generation.
 */
export function streamAssistantReply(
  request: AssistantRequest,
  callbacks: StreamCallbacks,
): AbortController {
  const controller = new AbortController();
  const { signal } = controller;

  const runOffline = () => {
    if (signal.aborted) return;
    callbacks.onMode('offline');
    window.setTimeout(() => {
      if (signal.aborted) return;
      try {
        const text = offlineReply(request.message, request.locale);
        callbacks.onToken(text);
        callbacks.onDone(text);
      } catch (error) {
        callbacks.onError(error);
      }
    }, 320);
  };

  (async () => {
    const mode = await probeAssistantMode();
    if (signal.aborted) return;
    if (mode !== 'live') {
      runOffline();
      return;
    }

    callbacks.onMode('live');
    const timeout = window.setTimeout(() => controller.abort(), STREAM_TIMEOUT_MS);
    try {
      const res = await fetch(CHAT_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: request.message,
          locale: request.locale,
          history: request.history.slice(-10),
        }),
        signal,
      });
      if (!res.ok || !res.body) throw new Error(`chat ${res.status}`);

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let full = '';
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        if (signal.aborted) break;
        buffer += decoder.decode(value, { stream: true });
        const frames = buffer.split('\n\n');
        buffer = frames.pop() ?? '';
        for (const frame of frames) {
          const delta = parseSseDelta(frame);
          if (delta) {
            full += delta;
            callbacks.onToken(delta);
          }
        }
      }
      if (!signal.aborted) callbacks.onDone(full);
    } catch {
      if (signal.aborted) return;
      // Honest fallback: disclose by continuing in offline mode.
      runOffline();
    } finally {
      window.clearTimeout(timeout);
    }
  })();

  return controller;
}
