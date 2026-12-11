/**
 * CreativeLab — functional AI creative studio (Phase 3) with honest states.
 *
 * Live image generation runs through the provider adapter
 * (src/assistant/provider.ts → POST /api/image, server-side credentials).
 * The adapter probes the endpoint once: when no provider is configured the
 * studio shows a clearly labelled unavailable state — never a fake
 * generation animation. What visitors always see is real work: the
 * original procedural SVG gallery generated in code.
 *
 * Generated images are returned to the browser only; nothing is stored
 * server-side. Download and copy-prompt work on generated results.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Sparkles,
  Lock,
  ImageOff,
  Download,
  Copy,
  Check,
  RefreshCw,
  LoaderCircle,
} from 'lucide-react';
import { useLanguage } from '../../hooks';
import {
  generateImage,
  probeCapability,
  probeReason,
  ImageGenerationError,
  type ImageErrorCode,
  type GeneratedImage,
} from '../../assistant/provider';
import './CreativeLab.css';

interface Artwork {
  id: string;
  promptKey: string;
  variant: 'orbit' | 'dunes' | 'garden';
}

const ARTWORK: Artwork[] = [
  { id: 'art-orbit', promptKey: 'creativeLab.artwork.orbit', variant: 'orbit' },
  { id: 'art-dunes', promptKey: 'creativeLab.artwork.dunes', variant: 'dunes' },
  { id: 'art-garden', promptKey: 'creativeLab.artwork.garden', variant: 'garden' },
];

type CreativeStyle = 'cosmic' | 'circuit' | 'minimal' | 'vibrant';

const STYLES: CreativeStyle[] = ['cosmic', 'circuit', 'minimal', 'vibrant'];

const ERROR_KEY: Record<ImageErrorCode, string> = {
  not_configured: 'creativeLab.image.errors.notConfigured',
  rate_limited: 'creativeLab.image.errors.rateLimited',
  auth: 'creativeLab.image.errors.auth',
  invalid_request: 'creativeLab.image.errors.invalidRequest',
  model_unavailable: 'creativeLab.image.errors.modelUnavailable',
  upstream_unavailable: 'creativeLab.image.errors.upstreamUnavailable',
  no_image_returned: 'creativeLab.image.errors.noImageReturned',
  network: 'creativeLab.image.errors.network',
};

function ProceduralArt({ variant, titleId }: { variant: Artwork['variant']; titleId: string }) {
  if (variant === 'orbit') {
    return (
      <svg viewBox="0 0 400 260" role="img" aria-labelledby={titleId} className="creative-lab__art-svg">
        <title id={titleId}>Orbit signal artwork</title>
        <defs>
          <radialGradient id="art-orbit-bg" cx="50%" cy="38%" r="75%">
            <stop offset="0%" stopColor="#141E27" />
            <stop offset="100%" stopColor="#080B10" />
          </radialGradient>
        </defs>
        <rect width="400" height="260" fill="url(#art-orbit-bg)" />
        {Array.from({ length: 26 }).map((_, i) => (
          <circle
            key={i}
            cx={18 + ((i * 137) % 370)}
            cy={16 + ((i * 83) % 230)}
            r={i % 5 === 0 ? 1.8 : 1}
            fill="#F0F3EF"
            opacity={0.25 + ((i * 7) % 10) / 14}
          />
        ))}
        <circle cx="200" cy="130" r="52" fill="#141E27" />
        <circle cx="200" cy="130" r="58" fill="none" stroke="#48E0C9" strokeWidth="2" opacity="0.7" />
        <ellipse cx="200" cy="130" rx="150" ry="44" fill="none" stroke="#48E0C9" strokeWidth="1.5" strokeDasharray="6 7" opacity="0.85" transform="rotate(-14 200 130)" />
        <ellipse cx="200" cy="130" rx="115" ry="80" fill="none" stroke="#D0F06A" strokeWidth="1.2" opacity="0.45" transform="rotate(24 200 130)" />
        <circle cx="322" cy="96" r="6" fill="#D0F06A" />
        <circle cx="96" cy="176" r="4" fill="#FF713F" />
        <circle cx="200" cy="130" r="10" fill="#48E0C9" />
      </svg>
    );
  }
  if (variant === 'dunes') {
    return (
      <svg viewBox="0 0 400 260" role="img" aria-labelledby={titleId} className="creative-lab__art-svg">
        <title id={titleId}>Desert circuit artwork</title>
        <defs>
          <linearGradient id="art-dunes-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#141E27" />
            <stop offset="62%" stopColor="#0A2E33" />
            <stop offset="100%" stopColor="#3A2415" />
          </linearGradient>
        </defs>
        <rect width="400" height="260" fill="url(#art-dunes-sky)" />
        <circle cx="308" cy="58" r="26" fill="#FF713F" opacity="0.9" />
        <circle cx="308" cy="58" r="34" fill="none" stroke="#FF713F" strokeWidth="1.5" opacity="0.4" />
        <path d="M0 168 Q 110 118 210 152 T 400 138 V260 H0 Z" fill="#0E2B24" />
        <path d="M0 196 Q 130 156 240 186 T 400 176 V260 H0 Z" fill="#081C22" />
        <path d="M0 228 Q 160 200 400 216 V260 H0 Z" fill="#080B10" />
        <path d="M40 210 L120 188 L200 206 L290 184 L360 202" fill="none" stroke="#D0F06A" strokeWidth="2" opacity="0.8" />
        {Array.from({ length: 12 }).map((_, i) => (
          <circle key={i} cx={34 + i * 31} cy={196 - (i % 4) * 7} r="2.4" fill="#48E0C9" />
        ))}
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 400 260" role="img" aria-labelledby={titleId} className="creative-lab__art-svg">
      <title id={titleId}>Data garden artwork</title>
      <defs>
        <linearGradient id="art-garden-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#141E27" />
          <stop offset="100%" stopColor="#080B10" />
        </linearGradient>
      </defs>
      <rect width="400" height="260" fill="url(#art-garden-bg)" />
      {Array.from({ length: 9 }).map((_, col) =>
        Array.from({ length: 5 }).map((_, row) => {
          const x = 48 + col * 40 + (row % 2) * 12;
          const y = 52 + row * 42;
          const h = 14 + ((col * 7 + row * 13) % 26);
          return (
            <g key={`${col}-${row}`} opacity={0.55 + ((col + row) % 3) * 0.18}>
              <rect x={x} y={y + 34 - h} width="10" height={h} rx="3" fill={col % 3 === 0 ? '#D0F06A' : '#48E0C9'} />
              <circle cx={x + 5} cy={y + 30 - h} r="5" fill={row % 2 === 0 ? '#FF713F' : '#D0F06A'} />
            </g>
          );
        }),
      )}
      <path d="M24 244 H376" stroke="#48E0C9" strokeWidth="2" opacity="0.6" />
    </svg>
  );
}

export function CreativeLab() {
  const { t } = useLanguage();
  const [prompt, setPrompt] = useState('');
  const [style, setStyle] = useState<CreativeStyle>('cosmic');
  const [available, setAvailable] = useState<boolean | null>(null);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<GeneratedImage | null>(null);
  const [promptCopied, setPromptCopied] = useState(false);
  /** Probe verdict: 'ready' | 'not_configured' | 'probe_failed' (transient — will re-check). */
  const [probeState, setProbeState] = useState<'ready' | 'not_configured' | 'probe_failed' | null>(null);
  const [retryIn, setRetryIn] = useState(0);
  const abortRef = useRef<AbortController | null>(null);

  // Probe the image provider — generation controls stay disabled (with an
  // explanation) until the server reports a configured provider. A
  // transient probe failure re-checks after a beat instead of disabling
  // the studio for the whole session.
  useEffect(() => {
    let cancelled = false;
    let retryTimer: number | undefined;
    const check = (attempt: number) => {
      void probeCapability('image', attempt > 0).then((ok) => {
        if (cancelled) return;
        if (ok) {
          setProbeState('ready');
          setAvailable(true);
          return;
        }
        const reason = probeReason('image');
        if (reason === 'not_configured') {
          setProbeState('not_configured');
          setAvailable(false);
          return;
        }
        setAvailable(false);
        setProbeState(attempt < 2 ? null : 'probe_failed');
        if (attempt < 2) {
          retryTimer = window.setTimeout(() => check(attempt + 1), 4000);
        }
      });
    };
    check(0);
    return () => {
      cancelled = true;
      if (retryTimer !== undefined) window.clearTimeout(retryTimer);
      abortRef.current?.abort();
    };
  }, []);

  // Countdown hint after a retryable failure (rate limit / busy provider).
  useEffect(() => {
    if (retryIn <= 0) return;
    const id = window.setTimeout(() => setRetryIn((n) => Math.max(0, n - 1)), 1000);
    return () => window.clearTimeout(id);
  }, [retryIn]);

  const runGenerate = useCallback(async () => {
    const text = prompt.trim();
    if (!text || generating || available !== true) return;
    setGenerating(true);
    setError(null);
    setRetryIn(0);
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const image = await generateImage(text, style, controller.signal);
      if (controller.signal.aborted) return;
      if (image === null) {
        // Probe said unavailable between mount and submit (e.g. key removed).
        setAvailable(false);
        setProbeState('not_configured');
        return;
      }
      setResult(image);
    } catch (err) {
      if (controller.signal.aborted) return;
      if (err instanceof ImageGenerationError) {
        setError(t(ERROR_KEY[err.code]));
        if (err.code === 'not_configured') {
          setAvailable(false);
          setProbeState('not_configured');
        } else if (err.code === 'rate_limited' || err.retryable) {
          setRetryIn(err.code === 'rate_limited' ? 20 : 8);
        }
      } else {
        setError(t('creativeLab.image.error'));
      }
    } finally {
      if (!controller.signal.aborted) setGenerating(false);
    }
  }, [prompt, style, generating, available, t]);

  const handleCopyPrompt = useCallback(async () => {
    const text = result?.prompt ?? prompt.trim();
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setPromptCopied(true);
      window.setTimeout(() => setPromptCopied(false), 1800);
    } catch {
      // Clipboard unavailable — the prompt text remains visible/selectable.
    }
  }, [prompt, result]);

  const canGenerate =
    available === true && prompt.trim().length > 0 && !generating && retryIn <= 0;

  return (
    <div className="creative-lab" id="creative-lab">
      <header className="creative-lab__head">
        <h3 className="creative-lab__title">
          <Sparkles size={20} aria-hidden="true" /> {t('creativeLab.title')}
        </h3>
        <p className="creative-lab__subtitle">{t('creativeLab.subtitle')}</p>
      </header>

      <div className="creative-lab__panel">
        {available === false && probeState !== null && (
          <div className="creative-lab__unavailable" role="status">
            <span className="creative-lab__unavailable-icon" aria-hidden="true">
              <ImageOff size={22} />
            </span>
            <div>
              <p className="creative-lab__unavailable-title">{t('creativeLab.unavailableTitle')}</p>
              <p className="creative-lab__unavailable-note">
                {probeState === 'probe_failed'
                  ? t('creativeLab.image.errors.network')
                  : t('creativeLab.unavailableNote')}
              </p>
            </div>
          </div>
        )}

        <form
          className="creative-lab__form"
          onSubmit={(e) => {
            e.preventDefault();
            void runGenerate();
          }}
        >
          <label htmlFor="creative-lab-prompt" className="creative-lab__label">
            {t('creativeLab.prompt.label')}
          </label>
          <textarea
            id="creative-lab-prompt"
            className="creative-lab__textarea"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder={t('creativeLab.prompt.placeholder')}
            rows={3}
            disabled={available === false}
            aria-disabled={available === false}
            maxLength={500}
          />

          <label htmlFor="creative-lab-style" className="creative-lab__label">
            {t('creativeLab.style.label')}
          </label>
          <select
            id="creative-lab-style"
            className="creative-lab__style-select"
            value={style}
            onChange={(e) => setStyle(e.target.value as CreativeStyle)}
            disabled={available === false}
          >
            {STYLES.map((s) => (
              <option key={s} value={s}>
                {t(`creativeLab.style.${s}`)}
              </option>
            ))}
          </select>

          <div className="creative-lab__actions">
            <button type="submit" className="btn btn-primary creative-lab__generate" disabled={!canGenerate}>
              {generating ? (
                <LoaderCircle size={16} className="creative-lab__spinner" aria-hidden="true" />
              ) : available === false ? (
                <Lock size={16} aria-hidden="true" />
              ) : (
                <Sparkles size={16} aria-hidden="true" />
              )}
              {generating ? t('creativeLab.prompt.generating') : t('creativeLab.prompt.generate')}
            </button>
            {result && !generating && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => void runGenerate()}
                disabled={!canGenerate}
              >
                <RefreshCw size={15} aria-hidden="true" /> {t('creativeLab.image.retry')}
              </button>
            )}
          </div>

          {generating && (
            <p className="creative-lab__note" role="status" aria-live="polite">
              {t('creativeLab.generatingNote')}
            </p>
          )}
          {error && (
            <div className="creative-lab__error" role="alert">
              <p>{error}</p>
              {retryIn > 0 && (
                <p className="creative-lab__error-hint" aria-live="polite">
                  {`${t('creativeLab.image.retry')} · ${retryIn}s`}
                </p>
              )}
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => void runGenerate()}
                disabled={!canGenerate || retryIn > 0}
              >
                <RefreshCw size={14} aria-hidden="true" /> {t('creativeLab.image.retry')}
              </button>
            </div>
          )}
          <p className="creative-lab__note">{t('creativeLab.providerNotice')}</p>
        </form>

        {result && (
          <figure className="creative-lab__result">
            <img
              src={result.dataUrl}
              alt={result.prompt}
              className="creative-lab__result-img"
              loading="lazy"
            />
            <figcaption className="creative-lab__result-caption">
              <span className="creative-lab__result-prompt" dir="auto">
                {result.prompt}
              </span>
              <span className="creative-lab__result-actions">
                <a
                  className="btn btn-secondary btn-sm"
                  href={result.dataUrl}
                  download="salim-samet-creation.png"
                >
                  <Download size={14} aria-hidden="true" /> {t('creativeLab.image.download')}
                </a>
                <button type="button" className="btn btn-ghost btn-sm" onClick={handleCopyPrompt}>
                  {promptCopied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
                  {promptCopied ? t('creativeLab.promptCopied') : t('creativeLab.copyPrompt')}
                </button>
              </span>
            </figcaption>
            <p className="creative-lab__note">{t('creativeLab.downloadNote')}</p>
          </figure>
        )}
      </div>

      <div className="creative-lab__gallery">
        {ARTWORK.map((art) => (
          <figure key={art.id} className="creative-lab__card">
            <ProceduralArt variant={art.variant} titleId={`${art.id}-title`} />
            <figcaption>{t(art.promptKey)}</figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}

export default CreativeLab;
