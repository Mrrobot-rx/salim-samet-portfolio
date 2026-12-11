/**
 * WorldMap — the eight destinations as accessible portal cards.
 *
 * Real anchor links (keyboard/screen-reader friendly, work without
 * JavaScript motion) over an original SVG/CSS star-orbit artwork.
 * Destination data comes from the shared world model so the 2D map,
 * the 3D station, and the HUD never disagree.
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
  Rocket,
} from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';
import { DESTINATIONS } from '../../world/destinations';
import './WorldMap.css';

interface WorldMapProps {
  onExplore3d?: () => void;
}

const ICONS: Record<string, ComponentType<{ size?: number; className?: string; 'aria-hidden'?: boolean | 'true' | 'false' }>> = {
  'signal-core': Radio,
  origin: Castle,
  systems: Cpu,
  'innovation-lab': FlaskConical,
  'creative-dimension': Sparkles,
  'memory-archive': Archive,
  'global-gateway': Globe,
  transmission: Send,
};

export function WorldMap({ onExplore3d }: WorldMapProps) {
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
            const Icon = ICONS[dest.id] ?? Radio;
            return (
              <li key={dest.id}>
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

        {onExplore3d && (
          <div className="world-map__station-entry">
            <p className="world-map__station-note">{t('world.explore3dNote')}</p>
            <button type="button" className="btn btn-primary btn-lg" onClick={onExplore3d}>
              <Rocket size={18} aria-hidden="true" />
              {t('world.explore3d')}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

export default WorldMap;
