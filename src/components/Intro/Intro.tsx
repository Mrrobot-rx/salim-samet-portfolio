/**
 * Intro — skippable boot entrance.
 *
 * Shows at most once per browser (localStorage flag). Reduced-motion
 * visitors, anyone who already entered, and deep links (#mindset etc.)
 * skip it entirely — the portfolio beneath is always one click away.
 */
import { useEffect, useRef, useState } from 'react';
import { Rocket, Compass, RotateCcw, Terminal, FastForward } from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';
import { getTranslations } from '../../locales';
import { Logo } from '../Logo';
import './Intro.css';

const SEEN_KEY = 'salim-portfolio-intro-seen';
const LINE_MS = 620;

interface IntroProps {
  /** Bumped by the parent to replay the intro on demand. */
  replaySignal: number;
  onFinish: () => void;
}

function shouldShowInitially(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    if (window.localStorage.getItem(SEEN_KEY)) return false;
  } catch {
    return false;
  }
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  // Deep links land straight on the destination — never hijack them.
  if (window.location.hash.length > 1) return false;
  return true;
}

export function Intro({ replaySignal, onFinish }: IntroProps) {
  const { t, locale } = useLanguage();
  const [visible, setVisible] = useState<boolean>(shouldShowInitially);
  const [lineCount, setLineCount] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const doneRef = useRef(false);
  const enterRef = useRef<HTMLButtonElement | null>(null);

  const bootLines = getTranslations(locale).intro.bootLines;
  const total = bootLines.length;

  const finish = (persist: boolean) => {
    if (doneRef.current) return;
    doneRef.current = true;
    if (persist) {
      try {
        window.localStorage.setItem(SEEN_KEY, '1');
      } catch {
        // storage unavailable — intro simply shows again next visit
      }
    }
    setLeaving(true);
    window.setTimeout(() => {
      setVisible(false);
      onFinish();
    }, 450);
  };

  // Replay requests (from Signal) reopen the intro without the seen flag.
  // Adjusting state during render is the React-docs pattern for prop-driven
  // resets — React re-renders immediately without committing the old value.
  const [lastReplaySignal, setLastReplaySignal] = useState(replaySignal);
  if (replaySignal !== lastReplaySignal) {
    setLastReplaySignal(replaySignal);
    if (replaySignal !== 0) {
      setLineCount(0);
      setLeaving(false);
      setVisible(true);
    }
  }

  // Re-arm the finish guard after a replay (ref writes belong in effects,
  // and this effect performs no setState).
  useEffect(() => {
    if (replaySignal !== 0) doneRef.current = false;
  }, [replaySignal]);

  useEffect(() => {
    if (!visible) return;
    const timer = window.setInterval(() => {
      setLineCount((count) => {
        if (count >= total) {
          window.clearInterval(timer);
          return count;
        }
        return count + 1;
      });
    }, LINE_MS);
    return () => window.clearInterval(timer);
  }, [visible, total]);

  useEffect(() => {
    if (visible) enterRef.current?.focus();
  }, [visible]);

  useEffect(() => {
    if (!visible) return;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [visible]);

  if (!visible) return null;

  const allShown = lineCount >= total;

  return (
    <div
      className={`intro ${leaving ? 'intro--leaving' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label={t('intro.enter')}
    >
      <div className="intro__scene" aria-hidden="true">
        <svg viewBox="0 0 640 360" className="intro__scene-svg" focusable="false">
          <defs>
            <radialGradient id="intro-planet" cx="38%" cy="32%" r="80%">
              <stop offset="0%" stopColor="#0E5A5E" />
              <stop offset="55%" stopColor="#062A2B" />
              <stop offset="100%" stopColor="#02050A" />
            </radialGradient>
            <radialGradient id="intro-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#00D9C5" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#00D9C5" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="640" height="360" fill="#02050A" />
          {Array.from({ length: 54 }).map((_, i) => (
            <circle key={i} cx={14 + ((i * 97) % 612)} cy={10 + ((i * 53) % 300)} r={i % 7 === 0 ? 1.7 : 1} fill="#EAF4F2" opacity={0.22 + ((i * 11) % 10) / 16} />
          ))}
          <circle cx="470" cy="150" r="118" fill="url(#intro-glow)" />
          <circle cx="470" cy="150" r="62" fill="url(#intro-planet)" stroke="#00D9C5" strokeOpacity="0.35" strokeWidth="1.5" />
          <ellipse cx="470" cy="150" rx="118" ry="26" fill="none" stroke="#00D9C5" strokeOpacity="0.5" strokeWidth="1.4" transform="rotate(-14 470 150)" />
          <ellipse cx="470" cy="150" rx="142" ry="34" fill="none" stroke="#C7FF4A" strokeOpacity="0.28" strokeWidth="1.2" transform="rotate(-14 470 150)" />
          <circle cx="320" cy="216" r="86" fill="none" stroke="#00D9C5" strokeOpacity="0.12" strokeWidth="1.5" strokeDasharray="4 7" />
          <g className="intro__station">
            <ellipse cx="320" cy="216" rx="104" ry="30" fill="none" stroke="#00D9C5" strokeOpacity="0.45" strokeWidth="2" />
            <ellipse cx="320" cy="216" rx="70" ry="20" fill="none" stroke="#C7FF4A" strokeOpacity="0.35" strokeWidth="1.5" />
            <rect x="300" y="196" width="40" height="34" rx="6" fill="#0B3D42" stroke="#00D9C5" strokeOpacity="0.8" />
            <circle cx="320" cy="186" r="7" fill="#00D9C5" />
            <circle cx="238" cy="216" r="4" fill="#00D9C5" />
            <circle cx="402" cy="216" r="4" fill="#FF713F" />
            <circle cx="320" cy="246" r="3.5" fill="#EAF4F2" />
          </g>
          <circle cx="320" cy="252" r="3" fill="#C7FF4A" className="intro__signal-dot" />
        </svg>
      </div>

      <button
        type="button"
        className="intro__skip btn btn-ghost btn-sm"
        onClick={() => finish(true)}
        aria-label={t('intro.skip')}
      >
        <FastForward size={15} aria-hidden="true" />
        {t('intro.skip')}
      </button>

      <div className="intro__panel">
        <Logo size="xl" animated ariaLabel="Salim Samet — THE DIGITAL WORLD" className="intro__logo" />

        <div className="intro__terminal holo-panel" aria-hidden="true">
          <span className="intro__terminal-bar">
            <Terminal size={14} />
            <span>MR ROBOT</span>
          </span>
          <ul className="intro__lines">
            {bootLines.slice(0, lineCount).map((line) => (
              <li key={line} className="intro__line">
                <span className="intro__prompt">&gt;</span> {line}
              </li>
            ))}
          </ul>
          {allShown && (
            <div className="intro__title">
              <p className="intro__welcome">{t('intro.welcome')}</p>
              <p className="intro__name">SALIM SAMET</p>
              <p className="intro__world">{t('intro.beginsHere')}</p>
            </div>
          )}
        </div>

        <div className="intro__actions">
          <button
            ref={enterRef}
            type="button"
            className="btn btn-primary btn-lg intro__enter"
            onClick={() => finish(true)}
            disabled={!allShown}
          >
            <Rocket size={18} aria-hidden="true" />
            {t('intro.enter')}
          </button>
          <button
            type="button"
            className="btn btn-secondary intro__explore"
            onClick={() => finish(true)}
          >
            <Compass size={18} aria-hidden="true" />
            {t('intro.explore')}
          </button>
        </div>

        <p className="intro__note">{t('intro.note')}</p>
      </div>
    </div>
  );
}

export function ReplayIntroButton({ onReplay }: { onReplay: () => void }) {
  const { t } = useLanguage();
  return (
    <button type="button" className="btn btn-ghost btn-sm intro__replay" onClick={onReplay}>
      <RotateCcw size={14} aria-hidden="true" />
      {t('intro.replay')}
    </button>
  );
}

export default Intro;
