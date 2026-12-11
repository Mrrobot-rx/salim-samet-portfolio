/**
 * CreativeLab — honest-state creative studio subsection.
 *
 * Live image generation is NOT connected in this preview (no provider
 * credentials, $0 budget), so the generate control stays disabled with a
 * plain-language explanation. What visitors see instead is real work:
 * original procedural SVG artwork generated in code.
 */
import { useState } from 'react';
import { Sparkles, Lock, ImageOff } from 'lucide-react';
import { useLanguage } from '../../hooks';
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

function ProceduralArt({ variant, titleId }: { variant: Artwork['variant']; titleId: string }) {
  if (variant === 'orbit') {
    return (
      <svg viewBox="0 0 400 260" role="img" aria-labelledby={titleId} className="creative-lab__art-svg">
        <title id={titleId}>Orbit signal artwork</title>
        <defs>
          <radialGradient id="art-orbit-bg" cx="50%" cy="38%" r="75%">
            <stop offset="0%" stopColor="#062A2B" />
            <stop offset="100%" stopColor="#05090D" />
          </radialGradient>
        </defs>
        <rect width="400" height="260" fill="url(#art-orbit-bg)" />
        {Array.from({ length: 26 }).map((_, i) => (
          <circle
            key={i}
            cx={18 + ((i * 137) % 370)}
            cy={16 + ((i * 83) % 230)}
            r={i % 5 === 0 ? 1.8 : 1}
            fill="#EAF4F2"
            opacity={0.25 + ((i * 7) % 10) / 14}
          />
        ))}
        <circle cx="200" cy="130" r="52" fill="#0B3D42" />
        <circle cx="200" cy="130" r="58" fill="none" stroke="#00D9C5" strokeWidth="2" opacity="0.7" />
        <ellipse cx="200" cy="130" rx="150" ry="44" fill="none" stroke="#00D9C5" strokeWidth="1.5" strokeDasharray="6 7" opacity="0.85" transform="rotate(-14 200 130)" />
        <ellipse cx="200" cy="130" rx="115" ry="80" fill="none" stroke="#C7FF4A" strokeWidth="1.2" opacity="0.45" transform="rotate(24 200 130)" />
        <circle cx="322" cy="96" r="6" fill="#C7FF4A" />
        <circle cx="96" cy="176" r="4" fill="#FF713F" />
        <circle cx="200" cy="130" r="10" fill="#00D9C5" />
      </svg>
    );
  }
  if (variant === 'dunes') {
    return (
      <svg viewBox="0 0 400 260" role="img" aria-labelledby={titleId} className="creative-lab__art-svg">
        <title id={titleId}>Desert circuit artwork</title>
        <defs>
          <linearGradient id="art-dunes-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#062A2B" />
            <stop offset="62%" stopColor="#0A2E33" />
            <stop offset="100%" stopColor="#3A2415" />
          </linearGradient>
        </defs>
        <rect width="400" height="260" fill="url(#art-dunes-sky)" />
        <circle cx="308" cy="58" r="26" fill="#FF713F" opacity="0.9" />
        <circle cx="308" cy="58" r="34" fill="none" stroke="#FF713F" strokeWidth="1.5" opacity="0.4" />
        <path d="M0 168 Q 110 118 210 152 T 400 138 V260 H0 Z" fill="#0E2B24" />
        <path d="M0 196 Q 130 156 240 186 T 400 176 V260 H0 Z" fill="#081C22" />
        <path d="M0 228 Q 160 200 400 216 V260 H0 Z" fill="#05090D" />
        <path d="M40 210 L120 188 L200 206 L290 184 L360 202" fill="none" stroke="#C7FF4A" strokeWidth="2" opacity="0.8" />
        {Array.from({ length: 12 }).map((_, i) => (
          <circle key={i} cx={34 + i * 31} cy={196 - (i % 4) * 7} r="2.4" fill="#00D9C5" />
        ))}
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 400 260" role="img" aria-labelledby={titleId} className="creative-lab__art-svg">
      <title id={titleId}>Data garden artwork</title>
      <defs>
        <linearGradient id="art-garden-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#062A2B" />
          <stop offset="100%" stopColor="#05090D" />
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
              <rect x={x} y={y + 34 - h} width="10" height={h} rx="3" fill={col % 3 === 0 ? '#C7FF4A' : '#00D9C5'} />
              <circle cx={x + 5} cy={y + 30 - h} r="5" fill={row % 2 === 0 ? '#FF713F' : '#C7FF4A'} />
            </g>
          );
        }),
      )}
      <path d="M24 244 H376" stroke="#00D9C5" strokeWidth="2" opacity="0.6" />
    </svg>
  );
}

export function CreativeLab() {
  const { t } = useLanguage();
  const [prompt, setPrompt] = useState('');

  return (
    <div className="creative-lab">
      <header className="creative-lab__head">
        <h3 className="creative-lab__title">
          <Sparkles size={20} aria-hidden="true" /> {t('creativeLab.title')}
        </h3>
        <p className="creative-lab__subtitle">{t('creativeLab.subtitle')}</p>
      </header>

      <div className="creative-lab__panel">
        <div className="creative-lab__unavailable" role="status">
          <span className="creative-lab__unavailable-icon" aria-hidden="true">
            <ImageOff size={22} />
          </span>
          <div>
            <p className="creative-lab__unavailable-title">{t('creativeLab.unavailableTitle')}</p>
            <p className="creative-lab__unavailable-note">{t('creativeLab.unavailableNote')}</p>
          </div>
        </div>

        <form className="creative-lab__form" onSubmit={(e) => e.preventDefault()}>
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
            disabled
            aria-disabled="true"
          />
          <button type="submit" className="btn btn-primary creative-lab__generate" disabled>
            <Lock size={16} aria-hidden="true" /> {t('creativeLab.prompt.generate')}
          </button>
        </form>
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
