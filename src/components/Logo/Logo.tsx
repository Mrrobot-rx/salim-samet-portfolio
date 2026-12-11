/**
 * Animated SS Geometric Logo
 * Cinematic brand mark for THE DIGITAL UNIVERSE
 */

import { useEffect, useRef, useState } from 'react';
import './Logo.css';

export interface LogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  animated?: boolean;
  className?: string;
  ariaLabel?: string;
}

export function Logo({
  size = 'md',
  animated = true,
  className = '',
  ariaLabel = 'Salim Samet - THE DIGITAL UNIVERSE',
}: LogoProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);

    const handler = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  const sizeClasses = {
    sm: 'logo--sm',
    md: 'logo--md',
    lg: 'logo--lg',
    xl: 'logo--xl',
  };

  const dimensions = {
    sm: { width: 32, height: 32 },
    md: { width: 48, height: 48 },
    lg: { width: 72, height: 72 },
    xl: { width: 120, height: 120 },
  };

  const { width, height } = dimensions[size];

  return (
    <svg
      ref={svgRef}
      className={`logo ${sizeClasses[size]} ${animated && !prefersReducedMotion ? 'logo--animated' : ''} ${className}`}
      width={width}
      height={height}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={ariaLabel}
      aria-hidden={false}
    >
      <defs>
        {/* Primary Gradient */}
        <linearGradient id="logo-gradient-primary" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#00D9C5" />
          <stop offset="100%" stopColor="#00A396" />
        </linearGradient>

        {/* Accent Gradient */}
        <linearGradient id="logo-gradient-accent" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#C7FF4A" />
          <stop offset="100%" stopColor="#A8E600" />
        </linearGradient>

        {/* Glow Filter */}
        <filter id="logo-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        {/* Pulse Animation */}
        <animateTransform
          id="pulse-scale"
          attributeName="transform"
          type="scale"
          values="1;1.05;1"
          dur="3s"
          repeatCount="indefinite"
          begin="0.5s"
        />
      </defs>

      {/* Background Circle */}
      <circle
        className="logo__bg-circle"
        cx="50"
        cy="50"
        r="48"
        fill="url(#logo-gradient-primary)"
        opacity="0.1"
        filter="url(#logo-glow)"
      />

      {/* Outer Ring */}
      <circle
        className="logo__outer-ring"
        cx="50"
        cy="50"
        r="46"
        stroke="url(#logo-gradient-primary)"
        strokeWidth="2"
        fill="none"
        strokeDasharray="288"
        strokeDashoffset="288"
      />

      {/* Inner Hexagon */}
      <polygon
        className="logo__hexagon"
        points="50,8 83.3,25 83.3,75 50,92 16.7,75 16.7,25"
        fill="none"
        stroke="url(#logo-gradient-accent)"
        strokeWidth="2.5"
        strokeDasharray="300"
        strokeDashoffset="300"
      />

      {/* S Letter - Left */}
      <path
        className="logo__letter logo__letter--left"
        d="M30 35 C30 25 40 25 40 25 L40 35 C40 45 30 45 30 45 L30 55 C30 65 40 65 40 65"
        stroke="url(#logo-gradient-primary)"
        strokeWidth="4"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray="80"
        strokeDashoffset="80"
      />

      {/* S Letter - Right */}
      <path
        className="logo__letter logo__letter--right"
        d="M70 35 C70 25 60 25 60 25 L60 35 C60 45 70 45 70 45 L70 55 C70 65 60 65 60 65"
        stroke="url(#logo-gradient-accent)"
        strokeWidth="4"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray="80"
        strokeDashoffset="80"
      />

      {/* Center Dot */}
      <circle
        className="logo__center-dot"
        cx="50"
        cy="50"
        r="3"
        fill="url(#logo-gradient-primary)"
        opacity="0"
        transform="scale(0)"
        style={{ transformOrigin: '50px 50px' }}
      />

      {/* Orbiting Particles */}
      <g className="logo__particles" fill="url(#logo-gradient-primary)">
        <circle className="logo__particle logo__particle--1" cx="50" cy="12" r="2" opacity="0" />
        <circle className="logo__particle logo__particle--2" cx="82" cy="30" r="1.5" opacity="0" />
        <circle className="logo__particle logo__particle--3" cx="88" cy="70" r="1.5" opacity="0" />
        <circle className="logo__particle logo__particle--4" cx="50" cy="88" r="2" opacity="0" />
        <circle className="logo__particle logo__particle--5" cx="12" cy="70" r="1.5" opacity="0" />
        <circle className="logo__particle logo__particle--6" cx="18" cy="30" r="1.5" opacity="0" />
      </g>

      {/* Data Stream Lines */}
      <g className="logo__data-streams" stroke="url(#logo-gradient-primary)" strokeWidth="1.5" opacity="0">
        <line className="logo__stream logo__stream--1" x1="25" y1="50" x2="35" y2="50" />
        <line className="logo__stream logo__stream--2" x1="65" y1="50" x2="75" y2="50" />
        <line className="logo__stream logo__stream--3" x1="50" y1="25" x2="50" y2="35" />
        <line className="logo__stream logo__stream--4" x1="50" y1="65" x2="50" y2="75" />
      </g>
    </svg>
  );
}

export default Logo;