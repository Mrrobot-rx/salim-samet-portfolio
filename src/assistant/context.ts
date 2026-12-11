/**
 * Shared contextual-intelligence context for Mr Robot (Phase 3).
 *
 * One resolution function feeds every surface: the contextual greeting,
 * the local offline FAQ, and the payload sent to /api/chat. It derives the
 * visitor's current destination from the URL hash (DOM layer) or, when the
 * 3D station is open, from the world store's nearest-destination state.
 * Destination definitions come from src/world/destinations.ts — the single
 * source shared with the portal map and the 3D station. Nothing here
 * duplicates destination or profile data.
 */
import { DESTINATIONS, HUB_DESTINATION_ID } from '../world/destinations';
import { useWorldStore } from '../world/gameStore';

export type AssistantContextKey =
  | 'hub'
  | 'signal'
  | 'origin'
  | 'systems'
  | 'lab'
  | 'creative'
  | 'knowledge'
  | 'connections'
  | 'contact';

export interface AssistantContext {
  /** Contextual greeting locale key segment (assistant.contextual.<key>). */
  key: AssistantContextKey;
  /** Stable destination id, or 'hub'. */
  destinationId: string;
  /** Human-readable focus topics the live system prompt can use. */
  focus: string;
}

const FOCUS_BY_ID: Record<string, AssistantContextKey> = {
  'signal-core': 'signal',
  origin: 'origin',
  systems: 'systems',
  'innovation-lab': 'lab',
  'creative-dimension': 'creative',
  'memory-archive': 'knowledge',
  'global-gateway': 'connections',
  transmission: 'contact',
};

const FOCUS_TOPICS: Record<AssistantContextKey, string> = {
  hub: 'general orientation in the station; suggest one of the eight destinations',
  signal: "Salim's professional identity, title, and summary",
  origin: 'philosophy, values, background, and the journey so far',
  systems: 'IT support experience, Windows/Linux, skills and technical capabilities',
  lab: 'GOABROAD AI and NUTRIVOX projects, plus the IT Support and Digital Creativity offerings',
  creative: 'visual design, artwork, and the Creative Lab with its procedural gallery',
  knowledge: 'experience timeline, education, and certificates',
  connections: 'languages Salim speaks and international interests',
  contact: 'how to contact Salim: email, WhatsApp, GitHub, LinkedIn',
};

const HASH_TO_CONTEXT: Record<string, AssistantContextKey> = {
  signal: 'signal',
  mindset: 'origin',
  journey: 'origin',
  capabilities: 'systems',
  lab: 'lab',
  'creative-lab': 'creative',
  knowledge: 'knowledge',
  connections: 'connections',
  'next-signal': 'contact',
};

/**
 * Resolve the visitor's current context. Priority: the 3D station's
 * nearest-destination state when the world is open, else the URL hash.
 * Never throws — unknown states fall back to the hub.
 */
export function resolveAssistantContext(): AssistantContext {
  let key: AssistantContextKey = 'hub';
  let destinationId = HUB_DESTINATION_ID;

  try {
    const world = useWorldStore.getState();
    // controlsVisible is set true while the station is mounted/open.
    if (world.controlsVisible) {
      const near = world.nearDestinationId;
      if (near && FOCUS_BY_ID[near]) {
        key = FOCUS_BY_ID[near];
        destinationId = near;
      } else if (world.nearestDestinationId && FOCUS_BY_ID[world.nearestDestinationId]) {
        key = FOCUS_BY_ID[world.nearestDestinationId];
        destinationId = world.nearestDestinationId;
      }
    } else if (typeof window !== 'undefined') {
      const hash = window.location.hash.replace('#', '');
      if (HASH_TO_CONTEXT[hash]) {
        key = HASH_TO_CONTEXT[hash];
        const dest = DESTINATIONS.find((d) => d.href === `#${hash}`);
        if (dest) destinationId = dest.id;
      }
    }
  } catch {
    // Hub default is always safe.
  }

  return { key, destinationId, focus: FOCUS_TOPICS[key] };
}

/** Locale key for the contextual greeting of the current context. */
export function contextualGreetingKey(): string {
  return `assistant.contextual.${resolveAssistantContext().key}`;
}
