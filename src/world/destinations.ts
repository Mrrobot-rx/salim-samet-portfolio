/**
 * Shared destination model for the Digital World.
 *
 * This is the single source used by the accessible 2D portal map and the
 * 3D orbital station. DOM ids remain the canonical, shareable routes.
 */

export type DestinationAccent = 'primary' | 'accent' | 'warning';

export interface DestinationDefinition {
  id: string;
  number: string;
  /** Canonical DOM/hash destination. */
  href: string;
  /** World-space position on the station ring. */
  position: [number, number, number];
  /** Rotation facing the central hub. */
  rotationY: number;
  accent: DestinationAccent;
  accentHex: string;
  /** Localized label key below `world.destinations`. */
  labelKey: string;
}

const STATION_RADIUS = 24;

function ringPosition(index: number): [number, number, number] {
  const angle = (index / 8) * Math.PI * 2 - Math.PI / 2;
  return [
    Math.cos(angle) * STATION_RADIUS,
    0,
    Math.sin(angle) * STATION_RADIUS,
  ];
}

function facingHub(index: number): number {
  const angle = (index / 8) * Math.PI * 2 - Math.PI / 2;
  return -angle + Math.PI / 2;
}

function destination(
  index: number,
  id: string,
  href: string,
  accent: DestinationAccent,
  accentHex: string,
  labelKey: string,
): DestinationDefinition {
  return {
    id,
    number: String(index + 1).padStart(2, '0'),
    href,
    position: ringPosition(index),
    rotationY: facingHub(index),
    accent,
    accentHex,
    labelKey,
  };
}

export const DESTINATIONS: DestinationDefinition[] = [
  destination(0, 'signal-core', '#signal', 'primary', '#48E0C9', 'world.destinations.signalCore'),
  destination(1, 'origin', '#mindset', 'accent', '#D0F06A', 'world.destinations.origin'),
  destination(2, 'systems', '#capabilities', 'primary', '#48E0C9', 'world.destinations.systems'),
  destination(3, 'innovation-lab', '#lab', 'accent', '#D0F06A', 'world.destinations.innovationLab'),
  // Creative Dimension = the Creative Lab studio inside THE LAB (distinct
  // from Origin/#mindset): procedural gallery + live generation studio.
  destination(4, 'creative-dimension', '#creative-lab', 'warning', '#FF713F', 'world.destinations.creativeDimension'),
  destination(5, 'memory-archive', '#knowledge', 'primary', '#48E0C9', 'world.destinations.memoryArchive'),
  destination(6, 'global-gateway', '#connections', 'accent', '#D0F06A', 'world.destinations.globalGateway'),
  destination(7, 'transmission', '#next-signal', 'warning', '#FF713F', 'world.destinations.transmission'),
];

export const HUB_DESTINATION_ID = 'central-hub';
export const STATION_BOUNDARY_RADIUS = 31;
export const INTERACTION_RADIUS = 5.2;
