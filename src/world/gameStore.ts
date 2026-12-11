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
}

export const worldInput: WorldInput = {
  forward: false,
  back: false,
  left: false,
  right: false,
  joystickX: 0,
  joystickY: 0,
  interactQueued: false,
};

/** Robot position shared between the 3D loop and HUD helpers. */
export const robotPosition = { x: 0, z: 9 };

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
  setQuality: (quality: WorldQuality) => void;
  setNearestDestinationId: (id: string) => void;
  setNearDestinationId: (id: string | null) => void;
  setInteractionTargetId: (id: string | null) => void;
  setControlsVisible: (visible: boolean) => void;
  markVisited: (id: string) => void;
}

export const useWorldStore = create<WorldState>()((set, get) => ({
  quality: typeof window === 'undefined' ? 'auto' : readQuality(),
  visited: typeof window === 'undefined' ? [] : readVisited(),
  nearestDestinationId: HUB_DESTINATION_ID,
  nearDestinationId: null,
  interactionTargetId: null,
  controlsVisible: false,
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
