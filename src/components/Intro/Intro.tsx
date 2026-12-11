/**
 * Intro — cinematic full-screen bootloader.
 *
 * Five scenes that feel like powering on an exploration system:
 * darkness with a single teal signal → system diagnostics → the robot's
 * eyes illuminate and it greets the explorer → the digital world is
 * revealed (title card over the living background) → ENTER THE WORLD.
 *
 * Honest by design: the "diagnostics" are a short cinematic typewriter,
 * never fake network/security operations. Shows at most once per browser
 * (localStorage), is skipped for reduced-motion visitors and deep links,
 * and can be replayed from the hero. No audio is ever autoplayed.
 */
import { useEffect, useRef, useState } from 'react';
import { Rocket, Compass, RotateCcw, Terminal, FastForward, Bot, Radio } from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';
import { getTranslations } from '../../locales';
import './Intro.css';

const SEEN_KEY = 'salim-portfolio-intro-seen';
const SCENE_MS = 300;
const LINE_STAGGER_MS = 90;
/** Dwell on the final scene before auto-completing into the portfolio.
 *  The bootloader must never trap a visitor who does not click. */
const FINAL_SCENE_DWELL_MS = 1600;

interface IntroProps {
  /** Bumped by the parent to replay the intro on demand. */
  replaySignal: number;
  onFinish: () => void;
  /** Fired when the primary ENTER button is used (opens the 3D station). */
  onEnterWorld?: () => void;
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

export function Intro({ replaySignal, onFinish, onEnterWorld }: IntroProps) {
  const { t, locale } = useLanguage();
  const strings = getTranslations(locale).intro;
  const [visible, setVisible] = useState<boolean>(shouldShowInitially);
  const [scene, setScene] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const doneRef = useRef(false);
  const enterRef = useRef<HTMLButtonElement | null>(null);

  const finish = (persist: boolean, enterWorld = false) => {
    if (doneRef.current) return;
    doneRef.current = true;
    if (persist) {
      try {
        window.localStorage.setItem(SEEN_KEY, '1');
      } catch {
        // storage unavailable — intro simply shows again next visit
      }
    }
    if (enterWorld) onEnterWorld?.();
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
      setScene(0);
      setLeaving(false);
      setVisible(true);
    }
  }

  // Re-arm the finish guard after a replay (ref writes belong in effects,
  // and this effect performs no setState).
  useEffect(() => {
    if (replaySignal !== 0) doneRef.current = false;
  }, [replaySignal]);

  // Scene clock: 0 darkness → 1 diagnostics → 2 robot → 3 reveal → 4 enter
  useEffect(() => {
    if (!visible) return;
    const timer = window.setInterval(() => {
      setScene((s) => {
        if (s >= 4) {
          window.clearInterval(timer);
          return s;
        }
        return s + 1;
      });
    }, SCENE_MS);
    return () => window.clearInterval(timer);
  }, [visible]);

  useEffect(() => {
    if (visible && scene >= 4) enterRef.current?.focus();
  }, [visible, scene]);

  // Failsafe: once the final scene is reached, auto-complete into the
  // portfolio after a short dwell. Clicking Enter/Explore/Skip still wins
  // first (doneRef guards double-finish); this only guarantees the
  // bootloader can never become a permanent loading screen.
  useEffect(() => {
    if (!visible || scene < 4) return;
    const timer = window.setTimeout(() => finish(true), FINAL_SCENE_DWELL_MS);
    return () => window.clearTimeout(timer);
    // finish is stable by construction (doneRef + setters); intentionally
    // keyed on visible/scene only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, scene]);

  useEffect(() => {
    if (!visible) return;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [visible]);

  if (!visible) return null;

  const bootLines = strings.bootLines;

  return (
    <div
      className={`intro ${leaving ? 'intro--leaving' : ''} intro--scene-${scene}`}
      role="dialog"
      aria-modal="true"
      aria-label={t('intro.enter')}
    >
      {/* Living starfield backdrop */}
      <div className="intro__stars" aria-hidden="true">
        <span className="intro__star intro__star--sm" />
        <span className="intro__star intro__star--md" />
        <span className="intro__star intro__star--lg" />
      </div>

      <button
        type="button"
        className="intro__skip btn btn-ghost btn-sm"
        onClick={() => finish(true)}
        aria-label={strings.skip}
      >
        <FastForward size={15} aria-hidden="true" />
        {strings.skip}
      </button>

      {/* Scene 1 — a single teal signal in the darkness */}
      {scene === 0 && (
        <div className="intro__signal-scene" aria-hidden="true">
          <span className="intro__signal-pulse" />
          <span className="intro__signal-core" />
          <span className="intro__powering">{strings.powering}</span>
        </div>
      )}

      {/* Scene 2 — restrained system diagnostics */}
      {scene === 1 && (
        <div className="intro__terminal holo-panel intro__scene-panel" role="status">
          <span className="intro__terminal-bar">
            <Terminal size={14} aria-hidden="true" />
            <span>{strings.signalLabel}</span>
          </span>
          <ul className="intro__lines">
            {bootLines.map((line, i) => (
              <li
                key={line}
                className="intro__line"
                style={{ animationDelay: `${i * LINE_STAGGER_MS}ms` }}
              >
                <span className="intro__prompt">&gt;</span> {line}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Scene 3 — the robot's eyes illuminate; it greets the explorer */}
      {scene === 2 && (
        <div className="intro__robot-scene" role="status">
          <div className="intro__robot-frame holo-panel" aria-hidden="true">
            <span className="intro__robot-avatar">
              <Bot size={64} />
            </span>
            <span className="intro__robot-eyes">
              <span className="intro__eye" />
              <span className="intro__eye" />
            </span>
            <span className="intro__robot-scan" />
          </div>
          <p className="intro__detected">
            <Radio size={16} aria-hidden="true" /> {strings.detected}
          </p>
          <p className="intro__welcome-line">{strings.welcome}</p>
        </div>
      )}

      {/* Scene 4–5 — the world reveal and the invitation to enter */}
      {scene >= 3 && (
        <div className="intro__reveal" role="status">
          <p className="intro__eyebrow">{strings.welcome}</p>
          <h1 className="intro__name">
            SALIM SAMET
            <span className="intro__world">THE DIGITAL WORLD</span>
          </h1>
          <p className="intro__tagline">{strings.tagline}</p>
          {scene >= 4 && (
            <div className="intro__actions">
              <button
                ref={enterRef}
                type="button"
                className="btn btn-primary btn-lg intro__enter"
                onClick={() => finish(true, true)}
              >
                <Rocket size={18} aria-hidden="true" />
                {strings.enter}
              </button>
              <button
                type="button"
                className="btn btn-secondary intro__explore"
                onClick={() => finish(true)}
              >
                <Compass size={18} aria-hidden="true" />
                {strings.explore}
              </button>
            </div>
          )}
          <p className="intro__note">{strings.note}</p>
        </div>
      )}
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
