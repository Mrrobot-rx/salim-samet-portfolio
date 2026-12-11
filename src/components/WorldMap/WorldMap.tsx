/**
 * WorldMap — the eight destinations as accessible portal cards.
 *
 * Real anchor links (keyboard/screen-reader friendly, work without
 * JavaScript motion) over an original SVG/CSS star-orbit artwork.
 * The 3D globe is a later phase; this 2D map is the honest fallback.
 */
import type { ComponentType } from 'react';
import {
  Radio,
  Castle,
  Cpu,
  FlaskConical,
  Sparkles,
  Archive,
  Globe,
  Send,
  ArrowUpRight,
} from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';
import './WorldMap.css';

interface Destination {
  href: string;
  number: string;
  labelKey: string;
  icon: ComponentType<{ size?: number; className?: string; 'aria-hidden'?: boolean | 'true' | 'false' }>;
  accent: 'primary' | 'accent' | 'warning';
}

const DESTINATIONS: Destination[] = [
  { href: '#signal', number: '01', labelKey: 'world.destinations.signalCore', icon: Radio, accent: 'primary' },
  { href: '#mindset', number: '02', labelKey: 'world.destinations.origin', icon: Castle, accent: 'accent' },
  { href: '#capabilities', number: '03', labelKey: 'world.destinations.systems', icon: Cpu, accent: 'primary' },
  { href: '#lab', number: '04', labelKey: 'world.destinations.innovationLab', icon: FlaskConical, accent: 'accent' },
  { href: '#mindset', number: '05', labelKey: 'world.destinations.creativeDimension', icon: Sparkles, accent: 'warning' },
  { href: '#knowledge', number: '06', labelKey: 'world.destinations.memoryArchive', icon: Archive, accent: 'primary' },
  { href: '#connections', number: '07', labelKey: 'world.destinations.globalGateway', icon: Globe, accent: 'accent' },
  { href: '#next-signal', number: '08', labelKey: 'world.destinations.transmission', icon: Send, accent: 'warning' },
];

export function WorldMap() {
  const { t } = useLanguage();

  return (
    <section id="world-map" className="world-map section" aria-labelledby="world-map-title">
      <div className="world-map__art" aria-hidden="true">
        <span className="world-map__orbit world-map__orbit--1" />
        <span className="world-map__orbit world-map__orbit--2" />
        <span className="world-map__orbit world-map__orbit--3" />
        <span className="world-map__core" />
      </div>

      <div className="container">
        <header className="section-header">
          <span className="section-tag">{t('world.title')}</span>
          <h2 id="world-map-title" className="section-title">
            {t('world.title')}
          </h2>
          <p className="section-subtitle">{t('world.subtitle')}</p>
        </header>

        <ul className="world-map__grid">
          {DESTINATIONS.map((dest) => {
            const Icon = dest.icon;
            return (
              <li key={dest.number}>
                <a
                  href={dest.href}
                  className={`world-map__portal world-map__portal--${dest.accent}`}
                  aria-label={`${dest.number} — ${t(dest.labelKey)}`}
                >
                  <span className="world-map__number" aria-hidden="true">
                    {dest.number}
                  </span>
                  <span className="world-map__icon" aria-hidden="true">
                    <Icon size={26} />
                  </span>
                  <span className="world-map__label">{t(dest.labelKey)}</span>
                  <ArrowUpRight size={16} className="world-map__arrow" aria-hidden="true" />
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

export default WorldMap;
