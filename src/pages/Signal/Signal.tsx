/**
 * THE SIGNAL - Hero Section
 * Cinematic introductory experience
 */

import { useEffect, useRef, useState } from 'react';
import { Logo } from '../../components/Logo';
import { useLanguage } from '../../hooks';
import './Signal.css';

export function Signal() {
  const { t } = useLanguage();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);
    const handler = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  // Trigger entrance animation
  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 100);
    return () => clearTimeout(timer);
  }, []);

  // Particle system
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || prefersReducedMotion) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    const particles: Particle[] = [];
    const particleCount = 80;

    interface Particle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      opacity: number;
      color: string;
      phase: number;
    }

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }

    function initParticles() {
      particles.length = 0;
      for (let i = 0; i < particleCount; i++) {
        particles.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          vx: (Math.random() - 0.5) * 0.3,
          vy: (Math.random() - 0.5) * 0.3,
          size: Math.random() * 2 + 0.5,
          opacity: Math.random() * 0.5 + 0.1,
          color: Math.random() > 0.5 ? '#00D9C5' : '#C7FF4A',
          phase: Math.random() * Math.PI * 2,
        });
      }
    }

    function connectParticles() {
      const maxDistance = 150;
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const distance = Math.sqrt(dx * dx + dy * dy);

          if (distance < maxDistance) {
            const opacity = (1 - distance / maxDistance) * 0.15;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(0, 217, 197, ${opacity})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }
    }

    function animate() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw connections
      connectParticles();

      // Draw and update particles
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.phase += 0.01;

        // Wrap around edges
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;

        // Pulsing opacity
        const pulseOpacity = p.opacity * (0.7 + 0.3 * Math.sin(p.phase));

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color.replace(')', `, ${pulseOpacity})`).replace('rgb', 'rgba').replace('#', '');
        // Convert hex to rgba
        const hex = p.color.replace('#', '');
        const r = parseInt(hex.slice(0, 2), 16);
        const g = parseInt(hex.slice(2, 4), 16);
        const b = parseInt(hex.slice(4, 6), 16);
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${pulseOpacity})`;
        ctx.fill();
      });

      animationId = requestAnimationFrame(animate);
    }

    resize();
    initParticles();
    animate();

    window.addEventListener('resize', resize);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resize);
    };
  }, [prefersReducedMotion]);

  return (
    <section id="signal" className="signal" aria-labelledby="signal-title">
      {/* Background Particles */}
      <canvas
        ref={canvasRef}
        className="signal__particles"
        aria-hidden="true"
        data-reduced-motion={prefersReducedMotion}
      />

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

          {/* CTA */}
          <div className={`signal__cta ${isVisible ? 'signal__cta--visible' : ''}`}>
            <a href="#mindset" className="btn btn-primary btn-lg signal__cta-button">
              {t('hero.cta')}
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </a>
          </div>

          {/* Scroll Indicator */}
          <div className={`signal__scroll ${isVisible ? 'signal__scroll--visible' : ''}`} aria-hidden="true">
            <svg className="signal__scroll-mouse" width="24" height="40" viewBox="0 0 24 40" fill="none" stroke="currentColor" strokeWidth="1.5">
              <rect x="2" y="2" width="20" height="36" rx="10" />
              <circle className="signal__scroll-wheel" cx="12" cy="12" r="2" fill="currentColor" />
            </svg>
            <span className="signal__scroll-text">{t('hero.scrollHint')}</span>
          </div>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="signal__stats" aria-hidden="true">
        <div className="container">
          <div className="signal__stats-grid">
            <div className="signal__stat">
              <span className="signal__stat-value">7+</span>
              <span className="signal__stat-label">Years Experience</span>
            </div>
            <div className="signal__stat">
              <span className="signal__stat-value">4</span>
              <span className="signal__stat-label">Major Projects</span>
            </div>
            <div className="signal__stat">
              <span className="signal__stat-value">4</span>
              <span className="signal__stat-label">Languages</span>
            </div>
            <div className="signal__stat">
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