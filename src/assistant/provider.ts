/**
 * Mr Robot provider adapter (Phase 3 — intelligent universe).
 *
 * Provider-independent surface over three same-origin Cloudflare Pages
 * Functions, always honestly disclosed in the UI:
 * - POST /api/chat     — streaming text (Gemini) with destination context
 * - POST /api/image    — image generation (Gemini image model, server-only)
 * - POST /api/transcribe — recorded-audio transcription (server-only)
 *
 * Each capability probes `{ ok: boolean }` once; any non-2xx, timeout, or
 * network error means "unavailable" and the UI falls back gracefully
 * (offline FAQ for chat, browser speech for voice, disabled controls with
 * an explanation for image/transcribe). No API keys ever live in frontend
 * code; no mode is ever faked.
 */
import type { ChatMessage } from '../types/profile';
import type { SupportedLocale } from '../locales';
import { offlineReply } from './knowledge';
import { resolveAssistantContext } from './context';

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
const IMAGE_ENDPOINT = '/api/image';
const TRANSCRIBE_ENDPOINT = '/api/transcribe';
const PROBE_TIMEOUT_MS = 3500;
const STREAM_TIMEOUT_MS = 45000;
const IMAGE_TIMEOUT_MS = 60000;
const TRANSCRIBE_TIMEOUT_MS = 60000;

type Capability = 'chat' | 'image' | 'transcribe';

export type ImageErrorCode =
  | 'not_configured'
  | 'rate_limited'
  | 'auth'
  | 'invalid_request'
  | 'model_unavailable'
  | 'upstream_unavailable'
  | 'no_image_returned'
  | 'network';

/** Typed generation failure — carries the server's stable error code so the UI can localize it. */
export class ImageGenerationError extends Error {
  readonly code: ImageErrorCode;
  readonly retryable: boolean;
  readonly status: number;
  constructor(code: ImageErrorCode, status: number, retryable: boolean) {
    super(`image generation failed (${code}, HTTP ${status})`);
    this.name = 'ImageGenerationError';
    this.code = code;
    this.status = status;
    this.retryable = retryable;
  }
}

const IMAGE_ERROR_CODES: readonly string[] = [
  'not_configured',
  'rate_limited',
  'auth',
  'invalid_request',
  'model_unavailable',
  'upstream_unavailable',
  'no_image_returned',
];

const cachedModes = new Map<Capability, boolean>();
const probePromises = new Map<Capability, Promise<boolean>>();
const probeReasons = new Map<Capability, string>();

/** Why the last probe failed ('not_configured' | 'probe_failed'), for honest UI copy. */
export function probeReason(capability: Capability): string | null {
  return probeReasons.get(capability) ?? null;
}

function endpointFor(capability: Capability): string {
  switch (capability) {
    case 'image':
      return IMAGE_ENDPOINT;
    case 'transcribe':
      return TRANSCRIBE_ENDPOINT;
    default:
      return CHAT_ENDPOINT;
  }
}

/**
 * Probe a capability once: POST a tiny ping expecting `{ ok: boolean }`.
 * Any failure means the capability is unavailable.
 */
export function probeCapability(capability: Capability, force = false): Promise<boolean> {
  if (!force) {
    const cached = cachedModes.get(capability);
    if (cached !== undefined) return Promise.resolve(cached);
  }
  const pending = probePromises.get(capability);
  if (pending && !force) return pending;

  const promise = (async (): Promise<boolean> => {
    try {
      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), PROBE_TIMEOUT_MS);
      const res = await fetch(endpointFor(capability), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ probe: true }),
        signal: controller.signal,
      });
      window.clearTimeout(timer);
      if (!res.ok) throw new Error(`probe ${capability} ${res.status}`);
      const body = (await res.json()) as { ok?: boolean; reason?: string };
      const ok = body.ok === true;
      if (ok) {
        cachedModes.set(capability, true);
        probeReasons.delete(capability);
      } else {
        // Definitive answer from the server (no key configured) — safe to cache.
        cachedModes.set(capability, false);
        probeReasons.set(capability, body.reason ?? 'not_configured');
      }
      return ok;
    } catch {
      // Transient failure (timeout, network, 5xx): do NOT cache false —
      // a slow first paint must not disable a working provider for the
      // whole session. Callers probing again later will re-check.
      if (cachedModes.get(capability) !== true) cachedModes.delete(capability);
      probeReasons.set(capability, 'probe_failed');
      return false;
    }
  })();

  probePromises.set(capability, promise);
  void promise.finally(() => {
    if (probePromises.get(capability) === promise) probePromises.delete(capability);
  });
  return promise;
}

/** Chat probe with the original AssistantMode shape (cached with chat). */
export function probeAssistantMode(): Promise<AssistantMode> {
  return probeCapability('chat').then((ok): AssistantMode => (ok ? 'live' : 'offline'));
}

/** Reset all cached probes (e.g. after a backend becomes available). */
export function resetAssistantModeCache(): void {
  cachedModes.clear();
  probePromises.clear();
  probeReasons.clear();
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
 * beat. The payload carries the visitor's current destination context so
 * the live model can answer from where they stand. Returns an
 * AbortController so the UI can stop generation.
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
    const live = await probeCapability('chat');
    if (signal.aborted) return;
    if (!live) {
      runOffline();
      return;
    }

    callbacks.onMode('live');
    const timeout = window.setTimeout(() => controller.abort(), STREAM_TIMEOUT_MS);
    try {
      const context = resolveAssistantContext();
      const res = await fetch(CHAT_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: request.message,
          locale: request.locale,
          history: request.history.slice(-10),
          context: {
            destinationId: context.destinationId,
            focus: context.focus,
          },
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

export interface GeneratedImage {
  /** Data URL (png/jpeg) returned by the server; never stored server-side. */
  dataUrl: string;
  prompt: string;
}

/**
 * Generate one image via /api/image. Resolves null when the provider is
 * not configured; rejects on transport/protocol errors so callers can show
 * an honest failure. Prompts are validated again server-side.
 */
export async function generateImage(
  prompt: string,
  style?: string,
  signal?: AbortSignal,
): Promise<GeneratedImage | null> {
  const available = await probeCapability('image');
  if (!available) return null;
  if (signal?.aborted) throw new DOMException('aborted', 'AbortError');

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), IMAGE_TIMEOUT_MS);
  const onAbort = () => controller.abort();
  signal?.addEventListener('abort', onAbort, { once: true });
  try {
    let res: Response;
    try {
      res = await fetch(IMAGE_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: prompt.trim(), style }),
        signal: controller.signal,
      });
    } catch (error) {
      if (signal?.aborted || controller.signal.aborted) throw error;
      throw new ImageGenerationError('network', 0, true);
    }
    if (!res.ok) {
      let code: ImageErrorCode = 'upstream_unavailable';
      let retryable = res.status >= 500 || res.status === 429;
      try {
        const body = (await res.json()) as { error?: string; retryable?: boolean };
        if (body.error && IMAGE_ERROR_CODES.includes(body.error)) {
          code = body.error as ImageErrorCode;
        }
        if (typeof body.retryable === 'boolean') retryable = body.retryable;
      } catch {
        // Non-JSON error body — HTTP status alone still classifies it.
      }
      throw new ImageGenerationError(code, res.status, retryable);
    }
    const body = (await res.json()) as { image?: string; prompt?: string };
    if (!body.image || !body.image.startsWith('data:image/')) {
      throw new ImageGenerationError('no_image_returned', res.status, false);
    }
    return { dataUrl: body.image, prompt: body.prompt ?? prompt.trim() };
  } finally {
    window.clearTimeout(timer);
    signal?.removeEventListener('abort', onAbort);
  }
}

/**
 * Transcribe a short recording via /api/transcribe. Sends the audio as a
 * base64 data URL in JSON (small recordings only — enforced server-side).
 * Resolves null when transcription is not configured; rejects on errors.
 */
export async function transcribeAudio(
  blob: Blob,
  locale: SupportedLocale,
  signal?: AbortSignal,
): Promise<string | null> {
  const available = await probeCapability('transcribe');
  if (!available) return null;
  if (signal?.aborted) throw new DOMException('aborted', 'AbortError');

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('audio read failed'));
    reader.readAsDataURL(blob);
  });

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), TRANSCRIBE_TIMEOUT_MS);
  const onAbort = () => controller.abort();
  signal?.addEventListener('abort', onAbort, { once: true });
  try {
    const res = await fetch(TRANSCRIBE_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ audio: dataUrl, locale }),
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`transcribe ${res.status}`);
    const body = (await res.json()) as { transcript?: string };
    return typeof body.transcript === 'string' ? body.transcript.trim() : null;
  } finally {
    window.clearTimeout(timer);
    signal?.removeEventListener('abort', onAbort);
  }
}
