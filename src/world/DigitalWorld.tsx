/**
 * DigitalWorld — explorable orbital station shell.
 *
 * The heavy Three.js scene is lazy-loaded and only mounted on request.
 * The DOM portfolio underneath always remains available; closing the
 * world (or any WebGL failure) returns to it untouched.
 */
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import {
  Rocket,
  X,
  Map as MapIcon,
  MousePointerClick,
  Gauge,
  BatteryLow,
  Joystick,
  Keyboard,
  MousePointer2,
  Check,
} from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';
import { getTranslations } from '../locales';
import { DESTINATIONS, HUB_DESTINATION_ID, INTERACTION_RADIUS } from './destinations';
import { robotPosition, useWorldStore, worldInput, type WorldQuality } from './gameStore';
import { RobotExplorer } from './RobotExplorer';
import './DigitalWorld.css';

const OrbitalStation = lazy(() =>
  import('./OrbitalStation').then((m) => ({ default: m.OrbitalStation })),
);

type EffectiveQuality = 'high' | 'balanced' | 'battery';

function resolveQuality(mode: WorldQuality): EffectiveQuality {
  if (mode === 'high' || mode === 'balanced' || mode === 'battery') return mode;
  if (typeof window === 'undefined') return 'balanced';
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  if (conn?.saveData) return 'battery';
  const cores = navigator.hardwareConcurrency ?? 4;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 4;
  if (cores <= 4 || memory <= 3) return 'balanced';
  return 'high';
}

function qualitySettings(quality: EffectiveQuality) {
  switch (quality) {
    case 'high':
      return { dpr: [1, 1.75] as [number, number], shadows: true, stars: 'high' as const };
    case 'balanced':
      return { dpr: [1, 1.35] as [number, number], shadows: true, stars: 'balanced' as const };
    default:
      return { dpr: [1, 1] as [number, number], shadows: false, stars: 'battery' as const };
  }
}

export function DigitalWorld({ onExit }: { onExit: () => void }) {
  const { t, locale } = useLanguage();
  const qualityMode = useWorldStore((s) => s.quality);
  const setQuality = useWorldStore((s) => s.setQuality);
  const effectiveQuality = useMemo(() => resolveQuality(qualityMode), [qualityMode]);
  const settings = useMemo(() => qualitySettings(effectiveQuality), [effectiveQuality]);

  const nearestId = useWorldStore((s) => s.nearestDestinationId);
  const nearId = useWorldStore((s) => s.nearDestinationId);
  const interactionTargetId = useWorldStore((s) => s.interactionTargetId);
  const visited = useWorldStore((s) => s.visited);
  const setNearest = useWorldStore((s) => s.setNearestDestinationId);
  const setNear = useWorldStore((s) => s.setNearDestinationId);
  const setInteractionTarget = useWorldStore((s) => s.setInteractionTargetId);
  const markVisited = useWorldStore((s) => s.markVisited);
  const setControlsVisible = useWorldStore((s) => s.setControlsVisible);

  const [webglFailed, setWebglFailed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    try {
      const probe = document.createElement('canvas');
      return !(probe.getContext('webgl2') || probe.getContext('webgl'));
    } catch {
      return true;
    }
  });
  const [mapOpen, setMapOpen] = useState(false);
  const joystickRef = useRef<HTMLDivElement | null>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0, active: false });

  const labels = useMemo(() => {
    const world = getTranslations(locale).world;
    const byKey: Record<string, string> = {
      [DESTINATIONS[0].id]: world.destinations.signalCore,
      [DESTINATIONS[1].id]: world.destinations.origin,
      [DESTINATIONS[2].id]: world.destinations.systems,
      [DESTINATIONS[3].id]: world.destinations.innovationLab,
      [DESTINATIONS[4].id]: world.destinations.creativeDimension,
      [DESTINATIONS[5].id]: world.destinations.memoryArchive,
      [DESTINATIONS[6].id]: world.destinations.globalGateway,
      [DESTINATIONS[7].id]: world.destinations.transmission,
    };
    return byKey;
  }, [locale]);

  const goToDestination = useCallback(
    (id: string) => {
      const dest = DESTINATIONS.find((d) => d.id === id);
      if (!dest) return;
      if (dest.href) window.location.hash = dest.href;
      markVisited(dest.id);
      setInteractionTarget(null);
      setMapOpen(false);
      onExit();
    },
    [markVisited, onExit, setInteractionTarget],
  );

  // Keyboard controls.
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) return;
      switch (e.code) {
        case 'KeyW':
        case 'ArrowUp':
          worldInput.forward = true;
          e.preventDefault();
          break;
        case 'KeyS':
        case 'ArrowDown':
          worldInput.back = true;
          e.preventDefault();
          break;
        case 'KeyA':
        case 'ArrowLeft':
          worldInput.left = true;
          e.preventDefault();
          break;
        case 'KeyD':
        case 'ArrowRight':
          worldInput.right = true;
          e.preventDefault();
          break;
        case 'KeyE':
          worldInput.interactQueued = true;
          break;
        case 'KeyM':
          setMapOpen((v) => !v);
          break;
        case 'Escape':
          if (mapOpen) setMapOpen(false);
          else onExit();
          break;
      }
    };
    const up = (e: KeyboardEvent) => {
      switch (e.code) {
        case 'KeyW':
        case 'ArrowUp':
          worldInput.forward = false;
          break;
        case 'KeyS':
        case 'ArrowDown':
          worldInput.back = false;
          break;
        case 'KeyA':
        case 'ArrowLeft':
          worldInput.left = false;
          break;
        case 'KeyD':
        case 'ArrowRight':
          worldInput.right = false;
          break;
      }
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      worldInput.forward = false;
      worldInput.back = false;
      worldInput.left = false;
      worldInput.right = false;
      worldInput.joystickX = 0;
      worldInput.joystickY = 0;
    };
  }, [mapOpen, onExit]);

  // Proximity + nearest destination tracking (HUD state, throttled by rAF).
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      let nearest = HUB_DESTINATION_ID;
      let nearestDist = Math.hypot(robotPosition.x, robotPosition.z);
      let near: string | null = null;
      for (const dest of DESTINATIONS) {
        const dx = robotPosition.x - dest.position[0];
        const dz = robotPosition.z - dest.position[2];
        const dist = Math.hypot(dx, dz);
        if (dist < nearestDist) {
          nearestDist = dist;
          nearest = dest.id;
        }
        if (dist <= INTERACTION_RADIUS) near = dest.id;
      }
      setNearest(nearest);
      setNear(near);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [setNearest, setNear]);

  // Interaction target (3D click) → open destination content.
  const handledInteractionRef = useRef<string | null>(null);
  useEffect(() => {
    if (!interactionTargetId) {
      handledInteractionRef.current = null;
      return;
    }
    if (handledInteractionRef.current === interactionTargetId) return;
    handledInteractionRef.current = interactionTargetId;
    goToDestination(interactionTargetId);
  }, [interactionTargetId, goToDestination]);

  // Lock body scroll while exploring; restore on exit.
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    setControlsVisible(true);
    return () => {
      document.body.style.overflow = previous;
      setControlsVisible(false);
    };
  }, [setControlsVisible]);

  const interact = () => {
    worldInput.interactQueued = true;
    if (nearId) {
      window.setTimeout(() => goToDestination(nearId), 350);
    }
  };

  const joystickMove = (clientX: number, clientY: number) => {
    const el = joystickRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = (clientX - cx) / (rect.width / 2);
    let dy = (clientY - cy) / (rect.height / 2);
    const len = Math.hypot(dx, dy);
    if (len > 1) {
      dx /= len;
      dy /= len;
    }
    setKnob({ x: dx * 34, y: dy * 34, active: true });
    worldInput.joystickX = dx;
    worldInput.joystickY = -dy;
  };

  const joystickEnd = () => {
    setKnob({ x: 0, y: 0, active: false });
    worldInput.joystickX = 0;
    worldInput.joystickY = 0;
  };

  if (webglFailed) {
    return (
      <div className="digital-world digital-world--fallback" role="status">
        <p>{t('world.webglUnavailable')}</p>
        <button type="button" className="btn btn-primary" onClick={onExit}>
          <X size={16} aria-hidden="true" /> {t('world.exit3d')}
        </button>
      </div>
    );
  }

  const nearestLabel =
    nearestId === HUB_DESTINATION_ID
      ? t('world.hub')
      : `${DESTINATIONS.find((d) => d.id === nearestId)?.number ?? ''} — ${labels[nearestId] ?? nearestId}`;
  const nearLabel = nearId ? `${labels[nearId] ?? nearId}` : null;

  const qualityOptions: { value: WorldQuality; labelKey: string }[] = [
    { value: 'auto', labelKey: 'world.qualityAuto' },
    { value: 'high', labelKey: 'world.qualityHigh' },
    { value: 'balanced', labelKey: 'world.qualityBalanced' },
    { value: 'battery', labelKey: 'world.qualityBattery' },
  ];

  return (
    <div className="digital-world" role="application" aria-label={t('world.title')}>
      <div className="digital-world__canvas">
        <Suspense
          fallback={
            <div className="digital-world__loading">
              <Rocket size={28} aria-hidden="true" />
              <span>{t('world.explore3d')}</span>
            </div>
          }
        >
          <Canvas
            dpr={settings.dpr}
            shadows={settings.shadows}
            gl={{ antialias: effectiveQuality !== 'battery', powerPreference: 'high-performance' }}
            camera={{ position: [0, 7.2, 19.5], fov: 52, near: 0.1, far: 320 }}
            onError={() => setWebglFailed(true)}
          >
            <color attach="background" args={['#05090D']} />
            <OrbitalStation quality={effectiveQuality} labels={labels} hubLabel={t('world.hub')} />
            <RobotExplorer />
          </Canvas>
        </Suspense>
      </div>

      {/* HUD */}
      <div className="digital-world__hud">
        <div className="digital-world__hud-top">
          <div className="digital-world__location">
            <span className="digital-world__location-label">{nearestLabel}</span>
            <span className="digital-world__discovered">
              {visited.length}/8 {t('world.discovered')}
            </span>
          </div>

          <div className="digital-world__actions">
            <label className="digital-world__quality">
              <Gauge size={15} aria-hidden="true" />
              <span className="sr-only">{t('world.quality')}</span>
              <select
                value={qualityMode}
                onChange={(e) => setQuality(e.target.value as WorldQuality)}
                aria-label={t('world.quality')}
              >
                {qualityOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {t(opt.labelKey)}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setMapOpen((v) => !v)}
              aria-expanded={mapOpen}
            >
              <MapIcon size={15} aria-hidden="true" /> {t('world.controlsMap')}
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={onExit}>
              <X size={15} aria-hidden="true" /> {t('world.exit3d')}
            </button>
          </div>
        </div>

        {effectiveQuality === 'battery' && (
          <p className="digital-world__battery-note" role="status">
            <BatteryLow size={14} aria-hidden="true" /> {t('world.batterySaverNote')}
          </p>
        )}

        {nearLabel && (
          <div className="digital-world__prompt" role="status">
            <span>{nearLabel}</span>
            <button type="button" className="btn btn-primary btn-sm" onClick={interact}>
              <MousePointerClick size={15} aria-hidden="true" /> {t('world.interactAction')}
            </button>
            <span className="digital-world__prompt-hint">{t('world.interactPrompt')}</span>
          </div>
        )}

        <div className="digital-world__controls-hint" aria-hidden="true">
          <span>
            <Keyboard size={14} /> WASD · E · M
          </span>
          <span>{t('world.controlsHint')}</span>
        </div>

        {/* Touch joystick */}
        <div
          ref={joystickRef}
          className="digital-world__joystick"
          role="application"
          aria-label={t('world.joystickLabel')}
          onPointerDown={(e) => {
            (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
            joystickMove(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => {
            if (knob.active) joystickMove(e.clientX, e.clientY);
          }}
          onPointerUp={joystickEnd}
          onPointerCancel={joystickEnd}
        >
          <span
            className="digital-world__knob"
            style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }}
            aria-hidden="true"
          >
            <Joystick size={18} />
          </span>
        </div>

        <button
          type="button"
          className="digital-world__interact-btn"
          onClick={interact}
          aria-label={t('world.interactAction')}
        >
          <MousePointer2 size={22} aria-hidden="true" />
          <span>{t('world.interactAction')}</span>
        </button>
      </div>

      {/* World map overlay */}
      {mapOpen && (
        <div className="digital-world__map" role="dialog" aria-modal="true" aria-label={t('world.title')}>
          <div className="digital-world__map-panel">
            <div className="digital-world__map-head">
              <h3>{t('world.title')}</h3>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setMapOpen(false)}>
                <X size={16} aria-hidden="true" /> {t('world.controlsClose')}
              </button>
            </div>
            <ul className="digital-world__map-list">
              {DESTINATIONS.map((dest) => {
                const done = visited.includes(dest.id);
                return (
                  <li key={dest.id}>
                    <button
                      type="button"
                      className="digital-world__map-item"
                      onClick={() => goToDestination(dest.id)}
                    >
                      <span className="digital-world__map-number">{dest.number}</span>
                      <span>{labels[dest.id] ?? dest.id}</span>
                      {done && <Check size={16} aria-hidden="true" />}
                    </button>
                  </li>
                );
              })}
            </ul>
            <p className="digital-world__map-note">{t('world.controlsHint')}</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default DigitalWorld;
