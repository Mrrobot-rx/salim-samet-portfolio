/**
 * Transient + persistent state for the explorable Digital World.
 *
 * Zustand keeps the render loop outside React state: movement input and
 * the robot position live in mutable refs, while HUD-facing values
 * (nearest destination, visited set, quality mode) trigger React renders.
 */
import { create } from 'zustand';
import { DESTINATIONS, HUB_DESTINATION_ID } from './destinations';

export type WorldQuality = 'auto' | 'high' | 'balanced' | 'battery';

export interface WorldInput {
  forward: boolean;
  back: boolean;
  left: boolean;
  right: boolean;
  /** Normalized touch joystick vector, x = strafe, y = forward. */
  joystickX: number;
  joystickY: number;
  interactQueued: boolean;
  /** True while the user drags the camera (mouse); robot turns with it. */
  cameraDragActive: boolean;
  /** Accumulated camera yaw (radians) from drag; 0 faces the hub by default. */
  cameraYaw: number;
  /** Set by HUD "return to hub"; consumed (and cleared) by RobotExplorer. */
  returnToHubQueued: boolean;
}

export const worldInput: WorldInput = {
  forward: false,
  back: false,
  left: false,
  right: false,
  joystickX: 0,
  joystickY: 0,
  interactQueued: false,
  cameraDragActive: false,
  cameraYaw: 0,
  returnToHubQueued: false,
};

/** Extra robot animation triggers set by HUD / station events. */
export type RobotAnimationState = 'idle' | 'walking' | 'interacting' | 'greeting' | 'inspecting' | 'celebrating' | 'listening';

export const robotAnimation = {
  state: 'idle' as RobotAnimationState,
  /** Seconds remaining for one-shot states (greeting/celebrating/inspecting). */
  timer: 0,
  /** Set by the voice toggle in Assistant; true while recording. */
  listening: false,
};

export function triggerRobotAnimation(state: Exclude<RobotAnimationState, 'idle' | 'walking' | 'listening'>, durationSeconds: number): void {
  robotAnimation.state = state;
  robotAnimation.timer = durationSeconds;
}

/** Robot position shared between the 3D loop and HUD helpers. */
export const robotPosition = { x: 0, z: 9 };

/**
 * Intro cinematic camera state (Phase "front-end redesign & bootloader").
 *
 * The doorway into the world now gets a real 3D fly-in: when the station
 * mounts, CameraRig starts far away high above the planet-facing side and
 * glides into the normal behind-the-robot position over ~2.4s. `introFlight`
 * is true only during that glide; any movement/joystick/camera input cancels
 * it instantly (and reduced-motion visitors never start it).
 */
export const introFlight = {
  active: false,
  progress: 0,
  duration: 2.4,
  /** worldInput keys that cut the flight short cleanly. */
  cancel: () => {
    introFlight.active = false;
  },
};

const QUALITY_KEY = 'salim-portfolio-world-quality';
const VISITED_KEY = 'salim-portfolio-world-visited';

function readQuality(): WorldQuality {
  try {
    const value = window.localStorage.getItem(QUALITY_KEY);
    if (value === 'high' || value === 'balanced' || value === 'battery' || value === 'auto') {
      return value;
    }
  } catch {
    // Storage can be unavailable in private browsing.
  }
  return 'auto';
}

function readVisited(): string[] {
  try {
    const raw = window.localStorage.getItem(VISITED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    const valid = new Set(DESTINATIONS.map((d) => d.id));
    return parsed.filter((id): id is string => typeof id === 'string' && valid.has(id));
  } catch {
    return [];
  }
}

interface WorldState {
  quality: WorldQuality;
  visited: string[];
  nearestDestinationId: string;
  nearDestinationId: string | null;
  interactionTargetId: string | null;
  controlsVisible: boolean;
  /** Distance (m) to the nearest destination, for the HUD readout. */
  nearestDistance: number;
  /** Last discovery toast payload (destination id + label), or null. */
  lastDiscovery: { id: string; label: string; at: number } | null;
  setQuality: (quality: WorldQuality) => void;
  setNearestDestinationId: (id: string) => void;
  setNearDestinationId: (id: string | null) => void;
  setInteractionTargetId: (id: string | null) => void;
  setControlsVisible: (visible: boolean) => void;
  setNearestDistance: (distance: number) => void;
  setLastDiscovery: (discovery: { id: string; label: string; at: number } | null) => void;
  markVisited: (id: string) => void;
}

export const useWorldStore = create<WorldState>()((set, get) => ({
  quality: typeof window === 'undefined' ? 'auto' : readQuality(),
  visited: typeof window === 'undefined' ? [] : readVisited(),
  nearestDestinationId: HUB_DESTINATION_ID,
  nearDestinationId: null,
  interactionTargetId: null,
  controlsVisible: false,
  nearestDistance: 0,
  lastDiscovery: null,
  setQuality: (quality) => {
    try {
      window.localStorage.setItem(QUALITY_KEY, quality);
    } catch {
      // Non-fatal: the in-memory mode still applies for this visit.
    }
    set({ quality });
  },
  setNearestDestinationId: (id) => {
    if (get().nearestDestinationId !== id) set({ nearestDestinationId: id });
  },
  setNearDestinationId: (id) => {
    if (get().nearDestinationId !== id) set({ nearDestinationId: id });
  },
  setInteractionTargetId: (id) => {
    if (get().interactionTargetId !== id) set({ interactionTargetId: id });
  },
  setControlsVisible: (visible) => {
    if (get().controlsVisible !== visible) set({ controlsVisible: visible });
  },
  setNearestDistance: (distance) => {
    if (Math.abs(get().nearestDistance - distance) > 0.4) set({ nearestDistance: Math.round(distance) });
  },
  setLastDiscovery: (discovery) => set({ lastDiscovery: discovery }),
  markVisited: (id) => {
    const visited = get().visited;
    if (visited.includes(id)) return;
    const next = [...visited, id];
    try {
      window.localStorage.setItem(VISITED_KEY, JSON.stringify(next));
    } catch {
      // Progress simply will not persist in restricted storage.
    }
    set({ visited: next });
  },
}));
