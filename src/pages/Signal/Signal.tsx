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
}

export function Signal({ onReplayIntro }: SignalProps) {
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

          {/* Subheadline */}
          <p className={`signal__subheadline ${isVisible ? 'signal__subheadline--visible' : ''}`}>
            {t('hero.introduction')}
          </p>

          {/* CTAs */}
          <div className={`signal__cta ${isVisible ? 'signal__cta--visible' : ''}`}>
            <a href="#mindset" className="btn btn-primary btn-lg signal__cta-button">
              {t('hero.cta')}
              <ArrowRight size={20} aria-hidden="true" />
            </a>
            <a href="#world-map" className="btn btn-secondary btn-lg signal__cta-button">
              {t('world.title')}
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
              <span className="signal__stat-label">Years Experience</span>
            </div>
            <div className="signal__stat">
              <FolderGit2 size={18} className="signal__stat-icon" aria-hidden="true" />
              <span className="signal__stat-value">4</span>
              <span className="signal__stat-label">Major Projects</span>
            </div>
            <div className="signal__stat">
              <Languages size={18} className="signal__stat-icon" aria-hidden="true" />
              <span className="signal__stat-value">5</span>
              <span className="signal__stat-label">Languages</span>
            </div>
            <div className="signal__stat">
              <Award size={18} className="signal__stat-icon" aria-hidden="true" />
              <span className="signal__stat-value">2</span>
              <span className="signal__stat-label">Certificates</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Signal;
