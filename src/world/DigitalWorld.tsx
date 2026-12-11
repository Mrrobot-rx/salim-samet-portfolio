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
  Crosshair,
  ScrollText,
  Sparkles,
  Video,
} from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';
import { getTranslations } from '../locales';
import { DESTINATIONS, HUB_DESTINATION_ID, INTERACTION_RADIUS } from './destinations';
import { robotPosition, triggerRobotAnimation, useWorldStore, worldInput, type WorldQuality } from './gameStore';
import { RobotExplorer } from './RobotExplorer';
import { introFlight } from './gameStore';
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
  const { t, locale, setLocale } = useLanguage();
  const qualityMode = useWorldStore((s) => s.quality);
  const setQuality = useWorldStore((s) => s.setQuality);
  const effectiveQuality = useMemo(() => resolveQuality(qualityMode), [qualityMode]);
  const settings = useMemo(() => qualitySettings(effectiveQuality), [effectiveQuality]);

  const nearestId = useWorldStore((s) => s.nearestDestinationId);
  const nearId = useWorldStore((s) => s.nearDestinationId);
  const interactionTargetId = useWorldStore((s) => s.interactionTargetId);
  const visited = useWorldStore((s) => s.visited);
  const nearestDistance = useWorldStore((s) => s.nearestDistance);
  const lastDiscovery = useWorldStore((s) => s.lastDiscovery);
  const setNearest = useWorldStore((s) => s.setNearestDestinationId);
  const setNear = useWorldStore((s) => s.setNearDestinationId);
  const setInteractionTarget = useWorldStore((s) => s.setInteractionTargetId);
  const markVisited = useWorldStore((s) => s.markVisited);
  const setControlsVisible = useWorldStore((s) => s.setControlsVisible);
  const setNearestDistance = useWorldStore((s) => s.setNearestDistance);
  const setLastDiscovery = useWorldStore((s) => s.setLastDiscovery);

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
  const [journalOpen, setJournalOpen] = useState(false);
  const [toastVisible, setToastVisible] = useState(false);
  const joystickRef = useRef<HTMLDivElement | null>(null);
  const canvasWrapRef = useRef<HTMLDivElement | null>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0, active: false });
  const camDrag = useRef<{ pointerId: number; lastX: number; lastY: number } | null>(null);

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
    (id: string, opts?: { stay?: boolean }) => {
      const dest = DESTINATIONS.find((d) => d.id === id);
      if (!dest) return;
      const isNewDiscovery = !useWorldStore.getState().visited.includes(id);
      markVisited(dest.id);
      triggerRobotAnimation('celebrating', 1.8);
      if (isNewDiscovery) {
        setLastDiscovery({ id, label: labels[id] ?? id, at: Date.now() });
      }
      if (opts?.stay) {
        setInteractionTarget(null);
        return;
      }
      if (dest.href) window.location.hash = dest.href;
      setInteractionTarget(null);
      setMapOpen(false);
      onExit();
    },
    [labels, markVisited, onExit, setInteractionTarget, setLastDiscovery],
  );

  // Discovery toast lifecycle.
  useEffect(() => {
    if (!lastDiscovery) return;
    setToastVisible(true);
    const hide = window.setTimeout(() => setToastVisible(false), 3400);
    const clear = window.setTimeout(() => setLastDiscovery(null), 4200);
    return () => {
      window.clearTimeout(hide);
      window.clearTimeout(clear);
    };
  }, [lastDiscovery, setLastDiscovery]);

  // Pointer camera drag (desktop mouse / touch on canvas): adjusts yaw so
  // WASD turns relative to the view instead of a fixed axis.
  const onCanvasPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    camDrag.current = { pointerId: e.pointerId, lastX: e.clientX, lastY: e.clientY };
    worldInput.cameraDragActive = true;
    (e.currentTarget as HTMLDivElement).setPointerCapture?.(e.pointerId);
  };
  const onCanvasPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = camDrag.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    const dx = e.clientX - drag.lastX;
    drag.lastX = e.clientX;
    drag.lastY = e.clientY;
    worldInput.cameraYaw += dx * 0.005;
  };
  const onCanvasPointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (camDrag.current?.pointerId === e.pointerId) {
      camDrag.current = null;
      worldInput.cameraDragActive = false;
    }
  };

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
      // Distance to the *current* nearest (hub distance when nearest is the
      // hub). Read fresh from the store each tick — not the render closure,
      // which would go stale between effect runs.
      const currentNearest = useWorldStore.getState().nearestDestinationId;
      setNearestDistance(currentNearest === HUB_DESTINATION_ID ? Math.hypot(robotPosition.x, robotPosition.z) : nearestDist);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [setNearest, setNear, setNearestDistance]);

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

  // Cinematic arrival: the camera glides in from deep space once per mount
  // (unless reduced motion). Any input cancels it in CameraRig.
  useEffect(() => {
    let cancelled = false;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduced) {
      introFlight.active = true;
      introFlight.progress = 0;
    }
    triggerRobotAnimation('greeting', 1.8);
    return () => {
      cancelled = true;
      void cancelled;
      introFlight.active = false;
    };
  }, []);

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
      <div
        ref={canvasWrapRef}
        className="digital-world__canvas"
        onPointerDown={onCanvasPointerDown}
        onPointerMove={onCanvasPointerMove}
        onPointerUp={onCanvasPointerEnd}
        onPointerCancel={onCanvasPointerEnd}
      >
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
            <color attach="background" args={['#080B10']} />
            <OrbitalStation quality={effectiveQuality} labels={labels} hubLabel={t('world.hub')} />
            <RobotExplorer />
          </Canvas>
        </Suspense>
      </div>

      {/* Discovery toast */}
      {lastDiscovery && toastVisible && (
        <div className="digital-world__toast holo-panel" role="status" aria-live="polite">
          <Sparkles size={18} className="digital-world__toast-icon" aria-hidden="true" />
          <div>
            <p className="digital-world__toast-title">
              {t('world.discoveryFound')}: {lastDiscovery.label}
            </p>
            <p className="digital-world__toast-sub">
              {visited.length >= 8 ? t('world.allDiscovered') : `${visited.length}/8 ${t('world.missionProgress')}`}
            </p>
          </div>
        </div>
      )}

      {/* HUD — spacecraft command deck: top bar + bottom rail */}
      <div className="digital-world__hud">
        <div className="digital-world__topbar holo-panel">
          <div className="digital-world__brand" aria-hidden="true">
            <span className="digital-world__brand-mark" />
            <span className="digital-world__brand-text">
              <span className="digital-world__brand-name">SALIM SAMET</span>
              <span className="digital-world__brand-sub">THE DIGITAL WORLD</span>
            </span>
          </div>

          <div className="digital-world__topbar-center">
            <span className="digital-world__location-label">{nearestLabel}</span>
            <span className="digital-world__location-meta">
              {nearestId !== HUB_DESTINATION_ID && (
                <span className="digital-world__distance">
                  {nearestDistance} {t('world.distanceLabel')}
                </span>
              )}
              <span className="digital-world__discovered">
                {visited.length}/8 {t('world.discovered')}
              </span>
            </span>
          </div>

          <div className="digital-world__actions">
            <div className="digital-world__language" role="group" aria-label={t('world.quality')}>
              <span className="sr-only">{t('world.quality')}</span>
              <button
                type="button"
                className="btn btn-ghost btn-sm digital-world__lang-btn"
                onClick={() => setLocale('en')}
                aria-pressed={locale === 'en'}
              >
                EN
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-sm digital-world__lang-btn"
                onClick={() => setLocale('fr')}
                aria-pressed={locale === 'fr'}
              >
                FR
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-sm digital-world__lang-btn"
                onClick={() => setLocale('ar')}
                aria-pressed={locale === 'ar'}
              >
                ع
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-sm digital-world__lang-btn"
                onClick={() => setLocale('ar-DZ')}
                aria-pressed={locale === 'ar-DZ'}
              >
                DZ
              </button>
            </div>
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

        {/* Mission journal */}
        {journalOpen && (
          <div className="digital-world__mission holo-panel" role="region" aria-label={t('world.missionTitle')}>
            <p className="digital-world__mission-head">
              {t('world.missionTitle')} — {visited.length}/8 {t('world.missionProgress')}
            </p>
            <div className="digital-world__mission-bar" role="progressbar" aria-valuenow={visited.length} aria-valuemin={0} aria-valuemax={8}>
              <span style={{ width: `${(visited.length / 8) * 100}%` }} />
            </div>
            <ul className="digital-world__mission-list">
              {DESTINATIONS.map((dest) => (
                <li key={dest.id} className={visited.includes(dest.id) ? 'is-done' : ''}>
                  <span className="digital-world__map-number">{dest.number}</span>
                  <span>{labels[dest.id] ?? dest.id}</span>
                  {visited.includes(dest.id) && <Check size={14} aria-hidden="true" />}
                </li>
              ))}
            </ul>
          </div>
        )}

        {nearLabel && (
          <div className="digital-world__prompt holo-panel" role="status">
            <kbd className="digital-world__key" aria-hidden="true">E</kbd>
            <span className="digital-world__prompt-text">
              {t('world.exploreAction')} {nearLabel}
            </span>
            <button type="button" className="btn btn-primary btn-sm" onClick={interact}>
              <MousePointerClick size={15} aria-hidden="true" /> {t('world.interactAction')}
            </button>
            <span className="digital-world__prompt-hint">{t('world.interactPrompt')}</span>
          </div>
        )}

        {/* Bottom command deck: quick navigation + robot access */}
        <div className="digital-world__bottomdeck holo-panel">
          <div className="digital-world__quicknav" role="group" aria-label={t('world.missionTitle')}>
            <button
              type="button"
              className="digital-world__deck-btn"
              onClick={() => setMapOpen((v) => !v)}
              aria-expanded={mapOpen}
            >
              <MapIcon size={17} aria-hidden="true" />
              <span>{t('world.controlsMap')}</span>
            </button>
            <button
              type="button"
              className="digital-world__deck-btn"
              onClick={() => setJournalOpen((v) => !v)}
              aria-expanded={journalOpen}
            >
              <ScrollText size={17} aria-hidden="true" />
              <span>{t('world.missionTitle')}</span>
            </button>
            <button
              type="button"
              className="digital-world__deck-btn"
              onClick={() => {
                worldInput.returnToHubQueued = true;
              }}
              aria-label={t('world.returnHub')}
            >
              <Crosshair size={17} aria-hidden="true" />
              <span>{t('world.returnHub')}</span>
            </button>
            <button
              type="button"
              className="digital-world__deck-btn digital-world__deck-btn--signal"
              onClick={() => {
                window.dispatchEvent(new CustomEvent('mr-robot:open'));
              }}
              aria-label={t('world.robotSignalHint')}
            >
              <span className="digital-world__signal-dot" aria-hidden="true" />
              <span>{t('world.robotSignal')}</span>
            </button>
          </div>

          <div className="digital-world__controls-hint" aria-hidden="true">
            <span>
              <Keyboard size={13} /> WASD · E · M
            </span>
            <span>{t('world.controlsHint')}</span>
          </div>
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
          onLostPointerCapture={joystickEnd}
        >
          <span
            className={`digital-world__knob${knob.active ? ' digital-world__knob--active' : ''}`}
            style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }}
            aria-hidden="true"
          >
            <Joystick size={18} />
          </span>
        </div>

        {/* Mobile camera yaw slider — drag to look around without covering the scene */}
        <div className="digital-world__camera-slider">
          <Video size={16} aria-hidden="true" />
          <input
            type="range"
            min={-180}
            max={180}
            defaultValue={0}
            aria-label={t('world.joystickLabel')}
            onChange={(e) => {
              worldInput.cameraYaw = (Number(e.target.value) * Math.PI) / 180;
            }}
          />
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

      {/* Orbital navigation map — spatial station chart, not a card list */}
      {mapOpen && (
        <div className="digital-world__map" role="dialog" aria-modal="true" aria-label={t('world.title')}>
          <div className="digital-world__map-panel holo-panel">
            <div className="digital-world__map-head">
              <h3>{t('world.title')}</h3>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setMapOpen(false)}>
                <X size={16} aria-hidden="true" /> {t('world.controlsClose')}
              </button>
            </div>

            <svg
              className="digital-world__chart"
              viewBox="0 0 480 360"
              role="img"
              aria-label={t('world.title')}
            >
              {/* orbit rings */}
              <circle cx="240" cy="180" r="58" className="digital-world__chart-orbit" />
              <circle cx="240" cy="180" r="118" className="digital-world__chart-orbit digital-world__chart-orbit--outer" />
              <circle cx="240" cy="180" r="148" className="digital-world__chart-orbit digital-world__chart-orbit--faint" />
              {/* spokes from hub to each destination */}
              {DESTINATIONS.map((dest) => {
                const x = 240 + (dest.position[0] / 31) * 148;
                const y = 180 + (dest.position[2] / 31) * 148;
                return (
                  <line
                    key={`spoke-${dest.id}`}
                    x1={240}
                    y1={180}
                    x2={x}
                    y2={y}
                    className="digital-world__chart-spoke"
                    stroke={dest.accentHex}
                  />
                );
              })}
              {/* hub core */}
              <circle cx="240" cy="180" r="13" className="digital-world__chart-hub" />
              <circle cx="240" cy="180" r="5" className="digital-world__chart-hub-core" />
              {/* robot position marker (live) */}
              <circle
                cx={240 + (robotPosition.x / 31) * 148}
                cy={180 + (robotPosition.z / 31) * 148}
                r="6"
                className="digital-world__chart-robot"
              />
              <circle
                cx={240 + (robotPosition.x / 31) * 148}
                cy={180 + (robotPosition.z / 31) * 148}
                r="2.4"
                className="digital-world__chart-robot-core"
              />
            </svg>

            <ul className="digital-world__map-list">
              {DESTINATIONS.map((dest) => {
                const done = visited.includes(dest.id);
                const dist = Math.round(Math.hypot(robotPosition.x - dest.position[0], robotPosition.z - dest.position[2]));
                return (
                  <li key={dest.id}>
                    <button
                      type="button"
                      className="digital-world__map-item"
                      onClick={() => goToDestination(dest.id)}
                    >
                      <span
                        className="digital-world__map-node"
                        style={{ ['--node' as string]: dest.accentHex }}
                        aria-hidden="true"
                      />
                      <span className="digital-world__map-number">{dest.number}</span>
                      <span className="digital-world__map-item-label">{labels[dest.id] ?? dest.id}</span>
                      <span className="digital-world__map-dist">
                        {dist} {t('world.distanceLabel')}
                      </span>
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
