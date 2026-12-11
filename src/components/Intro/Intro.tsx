/**
 * Intro — skippable boot entrance.
 *
 * Shows at most once per browser (localStorage flag). Reduced-motion
 * visitors, anyone who already entered, and deep links (#mindset etc.)
 * skip it entirely — the portfolio beneath is always one click away.
 */
import { useEffect, useRef, useState } from 'react';
import { Rocket, Compass, RotateCcw, Terminal } from 'lucide-react';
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
      <div className="intro__panel">
        <Logo size="xl" animated ariaLabel="Salim Samet — THE DIGITAL WORLD" className="intro__logo" />

        <div className="intro__terminal" aria-hidden="true">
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
            <p className="intro__title">
              <span className="intro__name">SALIM SAMET</span>
              <span className="intro__world">{t('world.title')}</span>
            </p>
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
