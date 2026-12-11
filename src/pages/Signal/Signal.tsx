/**
 * THE SIGNAL - Hero Section (Signal Core destination)
 * Cinematic introductory experience over the persistent world background.
 *
 * The particle canvas now lives in WorldBackground (one loop for the whole
 * site); this component only owns hero content, entrance animation, and
 * the replay-intro control.
 */

import { useEffect, useState } from 'react';
import { ArrowRight, Award, FolderGit2, Languages, Wrench, ChevronDown } from 'lucide-react';
import { Logo } from '../../components/Logo';
import { ReplayIntroButton } from '../../components/Intro';
import { useLanguage } from '../../hooks';
import './Signal.css';

interface SignalProps {
  onReplayIntro?: () => void;
  /** Opens the explorable 3D station (primary journey of the redesign). */
  onEnterWorld?: () => void;
}

export function Signal({ onReplayIntro, onEnterWorld }: SignalProps) {
  const { t } = useLanguage();
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  );
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handler = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  // Trigger entrance animation
  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 100);
    return () => clearTimeout(timer);
  }, []);

  return (
    <section id="signal" className="signal" aria-labelledby="signal-title">
      {/* Command-tower artwork: planet + orbital rings echoing the 3D station */}
      <div className="signal__tower-art" aria-hidden="true">
        <svg viewBox="0 0 640 360" className="signal__tower-svg" focusable="false">
          <defs>
            <radialGradient id="signal-planet" cx="38%" cy="32%" r="80%">
              <stop offset="0%" stopColor="#0E5A5E" />
              <stop offset="55%" stopColor="#141E27" />
              <stop offset="100%" stopColor="#02050A" />
            </radialGradient>
            <radialGradient id="signal-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#48E0C9" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#48E0C9" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="470" cy="150" r="118" fill="url(#signal-glow)" />
          <circle cx="470" cy="150" r="62" fill="url(#signal-planet)" stroke="#48E0C9" strokeOpacity="0.35" strokeWidth="1.5" />
          <ellipse cx="470" cy="150" rx="118" ry="26" fill="none" stroke="#48E0C9" strokeOpacity="0.5" strokeWidth="1.4" transform="rotate(-14 470 150)" />
          <ellipse cx="470" cy="150" rx="142" ry="34" fill="none" stroke="#D0F06A" strokeOpacity="0.28" strokeWidth="1.2" transform="rotate(-14 470 150)" />
          <circle cx="320" cy="262" r="86" fill="none" stroke="#48E0C9" strokeOpacity="0.14" strokeWidth="1.5" strokeDasharray="4 7" />
          <g className="signal__tower-station">
            <ellipse cx="320" cy="262" rx="104" ry="30" fill="none" stroke="#48E0C9" strokeOpacity="0.5" strokeWidth="2" />
            <ellipse cx="320" cy="262" rx="70" ry="20" fill="none" stroke="#D0F06A" strokeOpacity="0.4" strokeWidth="1.5" />
            <rect x="300" y="242" width="40" height="34" rx="6" fill="#141E27" stroke="#48E0C9" strokeOpacity="0.85" />
            <circle cx="320" cy="232" r="7" fill="#48E0C9" />
            <circle cx="238" cy="262" r="4" fill="#48E0C9" />
            <circle cx="402" cy="262" r="4" fill="#FF713F" />
            <circle cx="320" cy="292" r="3.5" fill="#F0F3EF" />
          </g>
        </svg>
      </div>

      {/* Glow Orbs */}
      <div className="signal__glow-orb signal__glow-orb--1" aria-hidden="true" />
      <div className="signal__glow-orb signal__glow-orb--2" aria-hidden="true" />
      <div className="signal__glow-orb signal__glow-orb--3" aria-hidden="true" />

      <div className="signal__container container">
        <div className="signal__content">
          {/* Logo */}
          <div className="signal__logo-wrapper">
            <Logo size="xl" animated={!prefersReducedMotion} ariaLabel={t('nav.signal')} />
          </div>

          {/* Headline */}
          <h1 id="signal-title" className={`signal__headline ${isVisible ? 'signal__headline--visible' : ''}`}>
            <span className="signal__greeting">{t('hero.greeting')}</span>
            <span className="signal__name">SALIM SAMET</span>
          </h1>

          {/* Professional role line — identity first, world second. */}
          <p className={`signal__role ${isVisible ? 'signal__subheadline--visible' : ''}`}>
            {t('hero.role')}
          </p>

          {/* Subheadline */}
          <p className={`signal__subheadline ${isVisible ? 'signal__subheadline--visible' : ''}`}>
            {t('hero.introduction')}
          </p>

          {/* CTAs — professional portfolio first (Explore Work), the
              immersive world second, contact always one tap away. The DOM
              portfolio stays reachable without entering 3D. */}
          <div className={`signal__cta ${isVisible ? 'signal__cta--visible' : ''}`}>
            <a href="#lab" className="btn btn-primary btn-lg signal__cta-button">
              {t('hero.primaryWork')}
              <ArrowRight size={20} aria-hidden="true" />
            </a>
            {onEnterWorld ? (
              <button
                type="button"
                className="btn btn-secondary btn-lg signal__cta-button"
                onClick={onEnterWorld}
              >
                {t('hero.enterWorld')}
              </button>
            ) : (
              <a href="#world-map" className="btn btn-secondary btn-lg signal__cta-button">
                {t('hero.enterWorld')}
              </a>
            )}
            <a href="#next-signal" className="btn btn-ghost btn-lg signal__cta-button">
              {t('hero.contact')}
            </a>
          </div>

          {onReplayIntro && <ReplayIntroButton onReplay={onReplayIntro} />}

          {/* Scroll Indicator */}
          <div className={`signal__scroll ${isVisible ? 'signal__scroll--visible' : ''}`} aria-hidden="true">
            <ChevronDown size={20} className="signal__scroll-chevron" />
            <span className="signal__scroll-text">{t('hero.scrollHint')}</span>
          </div>
        </div>
      </div>

      {/* Stats Bar — verified counts from the profile */}
      <div className="signal__stats" aria-hidden="true">
        <div className="container">
          <div className="signal__stats-grid">
            <div className="signal__stat">
              <Wrench size={18} className="signal__stat-icon" aria-hidden="true" />
              <span className="signal__stat-value">7+</span>
              <span className="signal__stat-label">{t('hero.stats.experience')}</span>
            </div>
            <div className="signal__stat">
              <FolderGit2 size={18} className="signal__stat-icon" aria-hidden="true" />
              <span className="signal__stat-value">4</span>
              <span className="signal__stat-label">{t('hero.stats.projects')}</span>
            </div>
            <div className="signal__stat">
              <Languages size={18} className="signal__stat-icon" aria-hidden="true" />
              <span className="signal__stat-value">5</span>
              <span className="signal__stat-label">{t('hero.stats.languages')}</span>
            </div>
            <div className="signal__stat">
              <Award size={18} className="signal__stat-icon" aria-hidden="true" />
              <span className="signal__stat-value">2</span>
              <span className="signal__stat-label">{t('hero.stats.certificates')}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Signal;
