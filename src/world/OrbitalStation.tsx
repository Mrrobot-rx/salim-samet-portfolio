/**
 * OrbitalStation — one continuous explorable environment.
 *
 * Central command hub, ring deck with glowing paths, eight destination
 * structures arranged around the hub, distant planet + orbital ring,
 * instanced starfield, fog, and follow-camera logic. All geometry is
 * procedural; destination labels are lightweight canvas textures.
 */
import { useMemo, useRef } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { DESTINATIONS, type DestinationDefinition } from './destinations';
import { introFlight, robotPosition, useWorldStore, worldInput } from './gameStore';

type QualityMode = 'high' | 'balanced' | 'battery';

function makeLabelTexture(text: string, accentHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);
  ctx.clearRect(0, 0, 512, 128);
  ctx.fillStyle = 'rgba(5, 9, 13, 0.72)';
  ctx.beginPath();
  ctx.roundRect(18, 22, 476, 84, 20);
  ctx.fill();
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = '#EAF4F2';
  const fontStack = '"Space Grotesk", "Noto Sans Arabic", system-ui, sans-serif';
  let fontSize = 34;
  ctx.font = `600 ${fontSize}px ${fontStack}`;
  // Shrink long localized labels (fr/ar) so they never overflow the sign.
  while (ctx.measureText(text).width > 440 && fontSize > 18) {
    fontSize -= 2;
    ctx.font = `600 ${fontSize}px ${fontStack}`;
  }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 256, 66);
  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 4;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

// Procedural planet surface — continents + polar caps drawn in code,
// no downloaded textures. Drawn once per mount, cheap on mobile GPUs.
function makePlanetTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  if (!ctx) return tex;

  const ocean = ctx.createLinearGradient(0, 0, 0, 512);
  ocean.addColorStop(0, '#0B3D42');
  ocean.addColorStop(0.5, '#062A2B');
  ocean.addColorStop(1, '#04191C');
  ctx.fillStyle = ocean;
  ctx.fillRect(0, 0, 1024, 512);

  let seed = 42;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  // Continents: clustered soft blobs in teal-green with lime dry edges
  for (let c = 0; c < 7; c++) {
    const cx = rand() * 1024;
    const cy = 120 + rand() * 272;
    for (let b = 0; b < 26; b++) {
      const bx = cx + (rand() - 0.5) * 220;
      const by = cy + (rand() - 0.5) * 110;
      const r = 12 + rand() * 44;
      const g = ctx.createRadialGradient(bx, by, 0, bx, by, r);
      g.addColorStop(0, 'rgba(23, 94, 84, 0.55)');
      g.addColorStop(0.7, 'rgba(14, 66, 60, 0.35)');
      g.addColorStop(1, 'rgba(14, 66, 60, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(bx, by, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Polar caps
  const cap = (flip: boolean) => {
    const g = ctx.createLinearGradient(0, flip ? 512 : 0, 0, flip ? 430 : 82);
    g.addColorStop(0, 'rgba(234, 244, 242, 0.85)');
    g.addColorStop(1, 'rgba(234, 244, 242, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, flip ? 430 : 0, 1024, 82);
  };
  cap(false);
  cap(true);

  // Wispy cloud bands
  ctx.globalAlpha = 0.16;
  ctx.fillStyle = '#EAF4F2';
  for (let i = 0; i < 90; i++) {
    const x = rand() * 1024;
    const y = rand() * 512;
    const w = 40 + rand() * 150;
    ctx.beginPath();
    ctx.ellipse(x, y, w, 5 + rand() * 9, (rand() - 0.5) * 0.3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Sparse city-light clusters on the night side region
  ctx.fillStyle = '#C7FF4A';
  for (let i = 0; i < 260; i++) {
    const x = 560 + rand() * 400;
    const y = 90 + rand() * 330;
    ctx.globalAlpha = 0.25 + rand() * 0.6;
    ctx.fillRect(x, y, 1.6, 1.6);
  }
  ctx.globalAlpha = 1;
  return tex;
}

function DestinationStructure({
  destination,
  label,
  isNear,
  isVisited,
  onSelect,
}: {
  destination: DestinationDefinition;
  label: string;
  isNear: boolean;
  isVisited: boolean;
  onSelect: (destination: DestinationDefinition) => void;
}) {
  const beacon = useRef<THREE.Mesh>(null);
  const ring = useRef<THREE.Mesh>(null);
  const texture = useMemo(
    () => makeLabelTexture(`${destination.number} · ${label}`, destination.accentHex),
    [destination.number, destination.accentHex, label],
  );

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (beacon.current) {
      const mat = beacon.current.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = isNear ? 3.4 : 1.5 + Math.sin(t * 2 + destination.position[0]) * 0.35;
      beacon.current.position.y = 4.35 + Math.sin(t * 1.4 + destination.position[2]) * 0.08;
    }
    if (ring.current) {
      ring.current.rotation.z = t * (isNear ? 0.7 : 0.22) * (destination.position[0] >= 0 ? 1 : -1);
    }
  });

  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    onSelect(destination);
  };

  return (
    <group position={destination.position} rotation={[0, destination.rotationY, 0]}>
      {/* platform */}
      <mesh position={[0, 0.08, 0]} receiveShadow>
        <cylinderGeometry args={[3.4, 3.8, 0.22, 36]} />
        <meshStandardMaterial color="#101B22" metalness={0.55} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.21, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.75, 3.05, 48]} />
        <meshBasicMaterial color={destination.accentHex} transparent opacity={isNear ? 0.95 : 0.5} />
      </mesh>

      {/* main pavilion */}
      <mesh position={[0, 1.65, -1.15]} castShadow receiveShadow>
        <boxGeometry args={[3.5, 3.1, 1.5]} />
        <meshStandardMaterial color="#14222B" metalness={0.62} roughness={0.42} />
      </mesh>
      <mesh position={[0, 2.25, -0.38]} material={new THREE.MeshStandardMaterial({
        color: destination.accentHex,
        emissive: destination.accentHex,
        emissiveIntensity: isNear ? 1.15 : 0.55,
        transparent: true,
        opacity: 0.82,
        roughness: 0.3,
      })}>
        <boxGeometry args={[2.7, 1.35, 0.06]} />
      </mesh>
      {/* side fins */}
      <mesh position={[-2.15, 1.9, -1.15]} rotation={[0, 0, 0.18]} castShadow>
        <boxGeometry args={[0.28, 3.4, 1.3]} />
        <meshStandardMaterial color="#0D171F" metalness={0.6} roughness={0.45} />
      </mesh>
      <mesh position={[2.15, 1.9, -1.15]} rotation={[0, 0, -0.18]} castShadow>
        <boxGeometry args={[0.28, 3.4, 1.3]} />
        <meshStandardMaterial color="#0D171F" metalness={0.6} roughness={0.45} />
      </mesh>

      {/* per-destination identity ornament (waveform, racks, flask, globe…) */}
      <DestinationOrnament id={destination.id} accentHex={destination.accentHex} isNear={isNear} />

      {/* raised dais step + accent light pool spilling onto the deck */}
      <mesh position={[0, 0.07, 0]} receiveShadow>
        <cylinderGeometry args={[4.15, 4.45, 0.14, 40]} />
        <meshStandardMaterial color="#0C151C" metalness={0.55} roughness={0.52} />
      </mesh>
      <mesh position={[0, 0.045, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[4.5, 5.3, 48]} />
        <meshBasicMaterial color={destination.accentHex} transparent opacity={isNear ? 0.55 : 0.16} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      {/* approach beacons flanking the entry path from the hub */}
      {[-1.7, 1.7].map((x) => (
        <group key={x} position={[x, 0, 3.1]}>
          <mesh position={[0, 0.3, 0]}>
            <cylinderGeometry args={[0.045, 0.06, 0.6, 8]} />
            <meshStandardMaterial color="#1B2C36" metalness={0.68} roughness={0.36} />
          </mesh>
          <mesh position={[0, 0.66, 0]}>
            <sphereGeometry args={[0.085, 10, 8]} />
            <meshBasicMaterial color={destination.accentHex} transparent opacity={isNear ? 1 : 0.65} />
          </mesh>
        </group>
      ))}

      {/* portal arch */}
      <mesh position={[-1, 1.45, 0.55]} castShadow>
        <boxGeometry args={[0.32, 2.9, 0.32]} />
        <meshStandardMaterial color="#1B2C36" metalness={0.68} roughness={0.36} />
      </mesh>
      <mesh position={[1, 1.45, 0.55]} castShadow>
        <boxGeometry args={[0.32, 2.9, 0.32]} />
        <meshStandardMaterial color="#1B2C36" metalness={0.68} roughness={0.36} />
      </mesh>
      <mesh position={[0, 3.05, 0.55]} castShadow>
        <boxGeometry args={[2.35, 0.34, 0.36]} />
        <meshStandardMaterial color="#1B2C36" metalness={0.68} roughness={0.36} />
      </mesh>
      <mesh position={[0, 2.82, 0.55]}>
        <boxGeometry args={[1.9, 0.09, 0.08]} />
        <meshBasicMaterial color={destination.accentHex} />
      </mesh>

      {/* rotating holographic ring + beacon */}
      <mesh ref={ring} position={[0, 2.45, 0.55]} rotation={[Math.PI / 2.6, 0, 0]}>
        <torusGeometry args={[0.82, 0.035, 8, 48]} />
        <meshBasicMaterial color={destination.accentHex} transparent opacity={isNear ? 0.95 : 0.55} />
      </mesh>
      <mesh ref={beacon} position={[0, 4.35, 0.45]}>
        <sphereGeometry args={[0.17, 16, 12]} />
        <meshStandardMaterial
          color={destination.accentHex}
          emissive={destination.accentHex}
          emissiveIntensity={1.8}
          roughness={0.25}
        />
      </mesh>
      <mesh position={[0, 3.85, 0.45]}>
        <cylinderGeometry args={[0.025, 0.025, 0.95, 8]} />
        <meshStandardMaterial color="#2B3B45" metalness={0.7} roughness={0.4} />
      </mesh>

      {/* visited marker */}
      {isVisited && (
        <mesh position={[1.65, 3.55, 0.55]}>
          <octahedronGeometry args={[0.16, 0]} />
          <meshBasicMaterial color="#C7FF4A" />
        </mesh>
      )}

      {/* holographic destination sign */}
      <mesh position={[0, 3.9, 0.72]} onClick={handleClick}>
        <planeGeometry args={[4.4, 1.1]} />
        <meshBasicMaterial map={texture} transparent side={THREE.DoubleSide} depthWrite={false} />
      </mesh>

      {/* generous invisible interaction target for touch/mouse */}
      <mesh position={[0, 1.6, 0.4]} onClick={handleClick}>
        <boxGeometry args={[4.6, 3.4, 2.6]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
}

function Planet({ quality }: { quality: QualityMode }) {
  const planet = useRef<THREE.Mesh>(null);
  const atmosphere = useRef<THREE.Mesh>(null);
  const ring = useRef<THREE.Mesh>(null);
  const surface = useMemo(() => makePlanetTexture(), []);
  const segments = quality === 'high' ? 48 : 28;
  const reducedMotion = useMemo(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    [],
  );

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (reducedMotion) return;
    if (planet.current) planet.current.rotation.y = t * 0.012;
    if (atmosphere.current) atmosphere.current.rotation.y = t * 0.016;
    if (ring.current) ring.current.rotation.z = t * 0.03;
  });

  return (
    <group position={[-72, 21, -118]}>
      <mesh ref={planet}>
        <sphereGeometry args={[21, segments, segments]} />
        <meshStandardMaterial map={surface} color="#BFE8E0" roughness={0.85} metalness={0.05} />
      </mesh>
      {/* terminator shadow shell — darkens the far side for depth */}
      <mesh scale={1.012} rotation={[0, 2.4, 0]}>
        <sphereGeometry args={[21, segments, segments]} />
        <meshBasicMaterial color="#02050A" transparent opacity={0.42} depthWrite={false} />
      </mesh>
      <mesh ref={atmosphere} scale={1.045}>
        <sphereGeometry args={[21, quality === 'high' ? 40 : 24, quality === 'high' ? 40 : 24]} />
        <meshBasicMaterial color="#00D9C5" transparent opacity={0.1} side={THREE.BackSide} depthWrite={false} />
      </mesh>
      <mesh ref={ring} rotation={[Math.PI / 2.35, 0.15, 0]}>
        <ringGeometry args={[27, 34, 64]} />
        <meshBasicMaterial color="#00D9C5" transparent opacity={0.16} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <mesh rotation={[Math.PI / 2.35, 0.15, 0]}>
        <ringGeometry args={[35, 37, 64]} />
        <meshBasicMaterial color="#C7FF4A" transparent opacity={0.1} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      {/* small moon */}
      <mesh position={[36, 14, -30]}>
        <sphereGeometry args={[3.2, 20, 20]} />
        <meshStandardMaterial color="#8A999A" roughness={0.9} metalness={0.05} />
      </mesh>
    </group>
  );
}

// Distinct silhouette + ornament per destination. All variants share the
// same platform/portal/sign skeleton in DestinationStructure above; these
// ornaments sit on the pavilion so each sector reads differently at a glance.
function DestinationOrnament({ id, accentHex, isNear }: { id: string; accentHex: string; isNear: boolean }) {
  const glow = isNear ? 1.5 : 0.85;
  const mat = new THREE.MeshStandardMaterial({
    color: accentHex,
    emissive: accentHex,
    emissiveIntensity: glow,
    roughness: 0.35,
    metalness: 0.2,
    transparent: true,
    opacity: 0.95,
  });
  const darkMat = new THREE.MeshStandardMaterial({ color: '#0D171F', metalness: 0.62, roughness: 0.42 });

  switch (id) {
    case 'signal-core':
      // vertical waveform bars of varying heights
      return (
        <group position={[0, 2.2, -1.95]}>
          {[-1.2, -0.8, -0.4, 0, 0.4, 0.8, 1.2].map((x, i) => (
            <mesh key={x} position={[x, 0, 0]} material={mat}>
              <boxGeometry args={[0.16, 0.6 + ((i * 7) % 5) * 0.32, 0.1]} />
            </mesh>
          ))}
        </group>
      );
    case 'origin':
      // stacked archive slabs with a timeline spine
      return (
        <group position={[0, 1.2, -2.0]}>
          {[0, 0.75, 1.5].map((y, i) => (
            <mesh key={y} position={[0, y, 0]} material={darkMat}>
              <boxGeometry args={[2.6 - i * 0.4, 0.5, 0.34]} />
            </mesh>
          ))}
          <mesh position={[0, 0.78, 0.22]} material={mat}>
            <boxGeometry args={[0.09, 2.2, 0.06]} />
          </mesh>
        </group>
      );
    case 'systems':
      // twin server racks with status strips
      return (
        <group position={[0, 1.35, -2.0]}>
          {[-1, 1].map((x) => (
            <group key={x} position={[x * 1.05, 0, 0]}>
              <mesh material={darkMat}>
                <boxGeometry args={[0.85, 2.5, 0.4]} />
              </mesh>
              {[0.75, 0.25, -0.25, -0.75].map((y) => (
                <mesh key={y} position={[0, y, 0.22]} material={mat}>
                  <boxGeometry args={[0.55, 0.09, 0.03]} />
                </mesh>
              ))}
            </group>
          ))}
        </group>
      );
    case 'innovation-lab':
      // flask silhouette + orbiting dots
      return (
        <group position={[0, 2.4, -1.95]}>
          <mesh material={mat}>
            <coneGeometry args={[0.55, 1.1, 6]} />
          </mesh>
          <mesh position={[0, 0.85, 0]} material={darkMat}>
            <cylinderGeometry args={[0.16, 0.2, 0.6, 10]} />
          </mesh>
          {[0, 120, 240].map((deg) => {
            const r = (deg * Math.PI) / 180;
            return (
              <mesh key={deg} position={[Math.cos(r) * 1.05, Math.sin(r) * 0.5, 0]} material={mat}>
                <sphereGeometry args={[0.1, 10, 8]} />
              </mesh>
            );
          })}
        </group>
      );
    case 'creative-dimension':
      // tilted frames / gallery panels
      return (
        <group position={[0, 2.1, -1.95]}>
          {[-1.15, 0, 1.15].map((x, i) => (
            <mesh key={x} position={[x, (i % 2) * 0.25, 0]} rotation={[0, 0, (i - 1) * 0.14]} material={i === 1 ? mat : darkMat}>
              <boxGeometry args={[0.9, 1.25, 0.1]} />
            </mesh>
          ))}
        </group>
      );
    case 'memory-archive':
      // tall archive tower with glowing slots
      return (
        <group position={[0, 2.6, -1.95]}>
          <mesh material={darkMat}>
            <boxGeometry args={[1.1, 3.4, 0.5]} />
          </mesh>
          {[-1.1, -0.55, 0, 0.55, 1.1].map((y) => (
            <mesh key={y} position={[0, y + 0.4, 0.27]} material={mat}>
              <boxGeometry args={[0.7, 0.14, 0.03]} />
            </mesh>
          ))}
        </group>
      );
    case 'global-gateway':
      // wireframe globe on a stand
      return (
        <group position={[0, 2.5, -1.95]}>
          <mesh>
            <sphereGeometry args={[0.95, 14, 12]} />
            <meshBasicMaterial color={accentHex} wireframe transparent opacity={isNear ? 0.95 : 0.6} />
          </mesh>
          <mesh position={[0, -1.35, 0]} material={darkMat}>
            <cylinderGeometry args={[0.08, 0.3, 0.9, 10]} />
          </mesh>
        </group>
      );
    case 'transmission':
      // dish array
      return (
        <group position={[0, 2.6, -1.95]}>
          <mesh rotation={[-0.7, 0, 0.3]} material={darkMat}>
            <coneGeometry args={[1.05, 0.5, 20, 1, true]} />
          </mesh>
          <mesh position={[0, 0.45, 0.3]} material={mat}>
            <sphereGeometry args={[0.14, 12, 10]} />
          </mesh>
          <mesh position={[0, -1.1, -0.1]} material={darkMat}>
            <cylinderGeometry args={[0.09, 0.24, 1.3, 10]} />
          </mesh>
        </group>
      );
    default:
      return null;
  }
}

/** Deterministic PRNG so starfield generation is pure/stable per mount. */
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function Starfield({ quality }: { quality: QualityMode }) {
  const geometry = useMemo(() => {
    const rand = mulberry32(1337);
    const count = quality === 'high' ? 1600 : quality === 'balanced' ? 1000 : 420;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const palette = [
      new THREE.Color('#EAF4F2'),
      new THREE.Color('#00D9C5'),
      new THREE.Color('#C7FF4A'),
      new THREE.Color('#FFB59A'),
    ];
    for (let i = 0; i < count; i++) {
      const radius = 90 + rand() * 170;
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos((rand() * 2 - 1) * 0.72);
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = Math.abs(radius * Math.cos(phi)) - 18;
      positions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);
      const color = palette[Math.floor(rand() * palette.length)];
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return geo;
  }, [quality]);

  return (
    <points geometry={geometry}>
      <pointsMaterial
        size={quality === 'battery' ? 0.32 : 0.55}
        vertexColors
        transparent
        opacity={0.9}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}

function Hub({ label }: { label: string }) {
  const core = useRef<THREE.Mesh>(null);
  const halo = useRef<THREE.Mesh>(null);
  const texture = useMemo(() => makeLabelTexture(label, '#00D9C5'), [label]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (core.current) core.current.rotation.y = t * 0.24;
    if (halo.current) halo.current.rotation.z = t * 0.18;
  });

  return (
    <group>
      <mesh position={[0, 0.12, 0]} receiveShadow>
        <cylinderGeometry args={[6.4, 7, 0.28, 48]} />
        <meshStandardMaterial color="#101B22" metalness={0.58} roughness={0.48} />
      </mesh>
      <mesh position={[0, 0.3, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[5.2, 5.65, 64]} />
        <meshBasicMaterial color="#00D9C5" transparent opacity={0.7} />
      </mesh>

      <mesh ref={core} position={[0, 2.3, 0]} castShadow>
        <icosahedronGeometry args={[1.25, 1]} />
        <meshStandardMaterial color="#123B3E" emissive="#00D9C5" emissiveIntensity={0.55} metalness={0.65} roughness={0.3} flatShading />
      </mesh>
      <mesh ref={halo} position={[0, 2.3, 0]} rotation={[Math.PI / 2.4, 0, 0]}>
        <torusGeometry args={[2.05, 0.05, 8, 64]} />
        <meshBasicMaterial color="#C7FF4A" transparent opacity={0.75} />
      </mesh>
      <mesh position={[0, 1.45, 0]}>
        <cylinderGeometry args={[0.32, 0.55, 1.5, 24]} />
        <meshStandardMaterial color="#1B2C36" metalness={0.72} roughness={0.34} />
      </mesh>

      {/* command mast rising through the core — the station's spire */}
      <mesh position={[0, 3.85, 0]}>
        <cylinderGeometry args={[0.07, 0.12, 3.1, 12]} />
        <meshStandardMaterial color="#1B2C36" metalness={0.75} roughness={0.32} />
      </mesh>
      <mesh position={[0, 4.62, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.05, 0.035, 8, 48]} />
        <meshBasicMaterial color="#00D9C5" transparent opacity={0.65} />
      </mesh>
      <mesh position={[0, 5.52, 0]}>
        <sphereGeometry args={[0.13, 14, 12]} />
        <meshBasicMaterial color="#C7FF4A" />
      </mesh>

      {/* tiered deck step + warm service ring around the hub */}
      <mesh position={[0, 0.07, 0]} receiveShadow>
        <cylinderGeometry args={[8.4, 8.8, 0.14, 48]} />
        <meshStandardMaterial color="#0B141C" metalness={0.55} roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.155, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[7.55, 7.85, 64]} />
        <meshBasicMaterial color="#FF713F" transparent opacity={0.4} side={THREE.DoubleSide} />
      </mesh>

      {/* docking arms reaching toward four diagonal sectors */}
      {[45, 135, 225, 315].map((deg) => {
        const rad = (deg * Math.PI) / 180;
        const x = Math.cos(rad) * 10.5;
        const z = Math.sin(rad) * 10.5;
        return (
          <group key={deg} position={[x, 0.33, z]} rotation={[0, -rad, 0]}>
            <mesh castShadow>
              <boxGeometry args={[5.2, 0.16, 0.55]} />
              <meshStandardMaterial color="#14222B" metalness={0.65} roughness={0.42} />
            </mesh>
            <mesh position={[2.8, 0.16, 0]}>
              <sphereGeometry args={[0.09, 10, 8]} />
              <meshBasicMaterial color="#00D9C5" />
            </mesh>
          </group>
        );
      })}

      {/* central navigation console — ring of tilted holo screens */}
      {[45, 135, 225, 315].map((deg) => {
        const rad = (deg * Math.PI) / 180;
        const x = Math.cos(rad) * 3.1;
        const z = Math.sin(rad) * 3.1;
        return (
          <group key={deg} position={[x, 0, z]} rotation={[0, -rad + Math.PI / 2, 0]}>
            <mesh position={[0, 0.5, 0]} castShadow>
              <boxGeometry args={[0.16, 1.0, 0.16]} />
              <meshStandardMaterial color="#1B2C36" metalness={0.7} roughness={0.38} />
            </mesh>
            <mesh position={[0, 1.25, 0]} rotation={[-0.32, 0, 0]}>
              <boxGeometry args={[1.5, 0.95, 0.06]} />
              <meshStandardMaterial color="#062A2B" emissive="#00D9C5" emissiveIntensity={0.5} metalness={0.3} roughness={0.4} transparent opacity={0.92} />
            </mesh>
            <mesh position={[0, 1.05, 0.14]} rotation={[-0.32, 0, 0]}>
              <boxGeometry args={[1.2, 0.07, 0.02]} />
              <meshBasicMaterial color="#C7FF4A" />
            </mesh>
          </group>
        );
      })}

      {/* Mr Robot communication terminal — tall beacon with orange tip */}
      <group position={[2.9, 0, -2.2]} rotation={[0, -0.9, 0]}>
        <mesh position={[0, 0.85, 0]} castShadow>
          <boxGeometry args={[0.14, 1.7, 0.14]} />
          <meshStandardMaterial color="#1B2C36" metalness={0.7} roughness={0.36} />
        </mesh>
        <mesh position={[0, 1.9, 0]} rotation={[-0.25, 0, 0]}>
          <boxGeometry args={[0.95, 0.65, 0.05]} />
          <meshStandardMaterial color="#062A2B" emissive="#FF713F" emissiveIntensity={0.45} metalness={0.3} roughness={0.4} transparent opacity={0.92} />
        </mesh>
        <mesh position={[0, 2.45, 0]}>
          <sphereGeometry args={[0.09, 12, 10]} />
          <meshBasicMaterial color="#FF713F" />
        </mesh>
      </group>

      {[0, 60, 120, 180, 240, 300].map((deg) => {
        const rad = (deg * Math.PI) / 180;
        const x = Math.cos(rad) * 4.8;
        const z = Math.sin(rad) * 4.8;
        return (
          <group key={deg} position={[x, 0, z]}>
            <mesh position={[0, 0.55, 0]} castShadow>
              <boxGeometry args={[0.18, 1.1, 0.18]} />
              <meshStandardMaterial color="#1B2C36" metalness={0.7} roughness={0.38} />
            </mesh>
            <mesh position={[0, 1.18, 0]}>
              <sphereGeometry args={[0.11, 12, 10]} />
              <meshBasicMaterial color={deg % 120 === 0 ? '#C7FF4A' : '#00D9C5'} />
            </mesh>
          </group>
        );
      })}

      <mesh position={[0, 4.25, 0]}>
        <planeGeometry args={[4.6, 1.15]} />
        <meshBasicMaterial map={texture} transparent side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
    </group>
  );
}

// Slow drifting dust motes near the deck — atmosphere without postprocessing.
function DeckDust({ quality }: { quality: QualityMode }) {
  const points = useRef<THREE.Points>(null);
  const geometry = useMemo(() => {
    const rand = mulberry32(777);
    const count = quality === 'battery' ? 90 : 220;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 4 + rand() * 26;
      const a = rand() * Math.PI * 2;
      positions[i * 3] = Math.cos(a) * r;
      positions[i * 3 + 1] = 0.4 + rand() * 3.4;
      positions[i * 3 + 2] = Math.sin(a) * r;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, [quality]);

  useFrame(({ clock }) => {
    if (points.current) points.current.rotation.y = clock.elapsedTime * 0.012;
  });

  return (
    <points ref={points} geometry={geometry}>
      <pointsMaterial size={0.07} color="#00D9C5" transparent opacity={0.5} sizeAttenuation depthWrite={false} />
    </points>
  );
}

function easeInOutCubic(x: number): number {
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function CameraRig() {
  const target = useMemo(() => new THREE.Vector3(0, 2.05, 9), []);
  const desired = useMemo(() => new THREE.Vector3(), []);
  const flightStart = useMemo(() => new THREE.Vector3(0, 30, 68), []);
  const flightTarget = useMemo(() => new THREE.Vector3(0, 4.5, 9), []);
  const flightTimer = useRef(0);
  const reducedMotion = useMemo(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    [],
  );

  // Boot the cinematic flight exactly once per mount — the station reveals
  // itself from deep space and settles behind the robot ("arrive naturally
  // at the starting position"). Reduced-motion visitors skip it entirely.
  useFrame(({ camera }, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    void rawDelta;

    // Any real input cancels the flight so the visitor is never fighting it.
    const userInterrupting =
      worldInput.forward ||
      worldInput.back ||
      worldInput.left ||
      worldInput.right ||
      worldInput.cameraDragActive ||
      Math.hypot(worldInput.joystickX, worldInput.joystickY) > 0.08;
    if (userInterrupting) introFlight.cancel();

    if (introFlight.active && !reducedMotion) {
      flightTimer.current += delta;
      const p = Math.min(1, flightTimer.current / introFlight.duration);
      introFlight.progress = p;
      const eased = easeInOutCubic(p);

      // Bezier-ish glide: far/high start → gentle arc → behind the robot.
      const aspectGuess = (camera as THREE.PerspectiveCamera).aspect || 1;
      const portrait = aspectGuess < 0.85;
      const endDistance = portrait ? 13.5 : 10.5;
      const endHeight = portrait ? 8.6 : 7.2;
      const yaw = worldInput.cameraYaw;
      desired.set(
        robotPosition.x - Math.sin(yaw) * endDistance,
        endHeight,
        robotPosition.z + Math.cos(yaw) * endDistance,
      );
      flightStart.set(robotPosition.x * 0.4, 30, robotPosition.z + 52);
      flightTarget.set(robotPosition.x, 2.05, robotPosition.z);

      // Cubic ease between the cinematic start and the gameplay position,
      // with a slight lift in the middle so the station sweeps into frame.
      const lift = Math.sin(eased * Math.PI) * 6;
      camera.position.lerpVectors(flightStart, desired, eased);
      camera.position.y += lift * (1 - eased);
      target.lerpVectors(flightTarget, new THREE.Vector3(robotPosition.x, 2.05, robotPosition.z), eased);
      camera.lookAt(target);
      if (p >= 1) introFlight.active = false;
      return;
    }

    // Normal gameplay follow — orbit behind the robot using the shared
    // camera yaw (mouse drag on desktop, HUD slider on touch). Portrait
    // phones get a slightly farther, higher camera so the robot is never
    // cropped by the HUD. Reduced-motion visitors get an instant camera.
    const yaw = worldInput.cameraYaw;
    const aspect = (camera as THREE.PerspectiveCamera).aspect || 1;
    const portrait = aspect < 0.85;
    const distance = portrait ? 13.5 : 10.5;
    const height = portrait ? 8.6 : 7.2;
    target.set(robotPosition.x, 2.05, robotPosition.z);
    desired.set(
      robotPosition.x - Math.sin(yaw) * distance,
      height,
      robotPosition.z + Math.cos(yaw) * distance,
    );
    const lerp = reducedMotion ? 1 : 1 - Math.exp(-delta * 3.2);
    camera.position.lerp(desired, lerp);
    camera.lookAt(target);
  });
  return null;
}

interface OrbitalStationProps {
  quality: QualityMode;
  labels: Record<string, string>;
  hubLabel: string;
}

export function OrbitalStation({ quality, labels, hubLabel }: OrbitalStationProps) {
  const nearDestinationId = useWorldStore((s) => s.nearDestinationId);
  const visited = useWorldStore((s) => s.visited);
  const setInteractionTargetId = useWorldStore((s) => s.setInteractionTargetId);

  const selectDestination = (destination: DestinationDefinition) => {
    setInteractionTargetId(destination.id);
  };

  return (
    <>
      <fog attach="fog" args={['#05090D', 42, 150]} />
      <ambientLight intensity={quality === 'battery' ? 0.85 : 0.65} color="#9ADBD2" />
      <hemisphereLight args={['#7EDDD2', '#05090D', quality === 'battery' ? 0.55 : 0.9]} />
      <directionalLight
        position={[-18, 26, 12]}
        intensity={quality === 'battery' ? 1.25 : 1.75}
        color="#D9FFF8"
        castShadow={quality !== 'battery'}
        shadow-mapSize={[quality === 'high' ? 2048 : 1024, quality === 'high' ? 2048 : 1024]}
      />
      <pointLight position={[0, 5, 0]} intensity={quality === 'battery' ? 18 : 30} distance={24} color="#00D9C5" />
      <pointLight position={[-40, 16, -55]} intensity={45} distance={130} color="#FF713F" />

      <Starfield quality={quality} />
      <Planet quality={quality} />
      <DeckDust quality={quality} />

      {/* distant orbital structures */}
      <group position={[38, 10, -48]} rotation={[0.2, 0.4, 0.08]}>
        <mesh>
          <torusGeometry args={[6, 0.18, 8, 48]} />
          <meshStandardMaterial color="#1B2C36" metalness={0.7} roughness={0.4} />
        </mesh>
        <mesh position={[0, 0, 0]}>
          <sphereGeometry args={[1.1, 20, 16]} />
          <meshStandardMaterial color="#0B3D42" emissive="#00D9C5" emissiveIntensity={0.25} roughness={0.6} />
        </mesh>
      </group>
      <group position={[-44, 7, 26]} rotation={[-0.1, -0.5, 0.2]}>
        <mesh>
          <boxGeometry args={[7, 0.5, 1.2]} />
          <meshStandardMaterial color="#14222B" metalness={0.65} roughness={0.45} />
        </mesh>
        <mesh position={[-2, 0.6, 0]}>
          <boxGeometry args={[1, 0.8, 0.8]} />
          <meshBasicMaterial color="#FF713F" />
        </mesh>
        <mesh position={[2, 0.6, 0]}>
          <boxGeometry args={[1, 0.8, 0.8]} />
          <meshBasicMaterial color="#00D9C5" />
        </mesh>
      </group>

      {/* main deck + boundary */}
      <mesh position={[0, -0.06, 0]} receiveShadow>
        <cylinderGeometry args={[31, 32, 0.18, 72]} />
        <meshStandardMaterial color="#081116" metalness={0.5} roughness={0.62} />
      </mesh>
      <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[29.2, 29.65, 96]} />
        <meshBasicMaterial color="#00D9C5" transparent opacity={0.28} side={THREE.DoubleSide} />
      </mesh>

      {/* perimeter safety rail — posts + glowing handrail ring */}
      <mesh position={[0, 0.62, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[28.9, 0.04, 6, 96]} />
        <meshBasicMaterial color="#00D9C5" transparent opacity={0.3} />
      </mesh>
      {Array.from({ length: 20 }, (_, i) => {
        const a = (i / 20) * Math.PI * 2;
        const x = Math.cos(a) * 28.9;
        const z = Math.sin(a) * 28.9;
        return (
          <group key={i} position={[x, 0, z]}>
            <mesh position={[0, 0.31, 0]}>
              <cylinderGeometry args={[0.035, 0.045, 0.62, 6]} />
              <meshStandardMaterial color="#1B2C36" metalness={0.65} roughness={0.4} />
            </mesh>
            <mesh position={[0, 0.66, 0]}>
              <sphereGeometry args={[0.06, 8, 6]} />
              <meshBasicMaterial color={i % 2 === 0 ? '#00D9C5' : '#C7FF4A'} transparent opacity={0.8} />
            </mesh>
          </group>
        );
      })}

      {/* far satellites — solar wings + beacon tips for depth */}
      {([
        [58, 16, -26, 0.5],
        [-64, 24, -44, -0.4],
        [30, 30, -72, 0.9],
      ] as const).map(([x, y, z, ry]) => (
        <group key={`${x}-${z}`} position={[x, y, z]} rotation={[0.15, ry, 0.1]}>
          <mesh>
            <boxGeometry args={[1.4, 1.4, 2.4]} />
            <meshStandardMaterial color="#14222B" metalness={0.68} roughness={0.4} />
          </mesh>
          <mesh position={[-3.4, 0, 0]}>
            <boxGeometry args={[4.6, 0.08, 1.6]} />
            <meshStandardMaterial color="#062A2B" emissive="#00D9C5" emissiveIntensity={0.35} metalness={0.5} roughness={0.35} />
          </mesh>
          <mesh position={[3.4, 0, 0]}>
            <boxGeometry args={[4.6, 0.08, 1.6]} />
            <meshStandardMaterial color="#062A2B" emissive="#00D9C5" emissiveIntensity={0.35} metalness={0.5} roughness={0.35} />
          </mesh>
          <mesh position={[0, 1.1, 0]}>
            <sphereGeometry args={[0.16, 10, 8]} />
            <meshBasicMaterial color="#FF713F" />
          </mesh>
        </group>
      ))}

      <Hub label={hubLabel} />

      {/* spokes and outer ring paths */}
      {DESTINATIONS.map((destination) => {
        const angle = Math.atan2(destination.position[2], destination.position[0]);
        const midX = destination.position[0] * 0.55;
        const midZ = destination.position[2] * 0.55;
        const edgeX = Math.cos(angle) * 14.5;
        const edgeZ = Math.sin(angle) * 14.5;
        return (
          <group key={`path-${destination.id}`}>
            <mesh position={[midX, 0.035, midZ]} rotation={[-Math.PI / 2, 0, -angle]}>
              <planeGeometry args={[17.5, 0.34]} />
              <meshBasicMaterial color={destination.accentHex} transparent opacity={0.34} />
            </mesh>
            {/* guide beacon at the spoke midpoint */}
            <mesh position={[edgeX, 0.55, edgeZ]}>
              <sphereGeometry args={[0.12, 12, 10]} />
              <meshBasicMaterial color={destination.accentHex} transparent opacity={0.9} />
            </mesh>
            <mesh position={[edgeX, 0.22, edgeZ]}>
              <cylinderGeometry args={[0.04, 0.04, 0.44, 8]} />
              <meshStandardMaterial color="#1B2C36" metalness={0.65} roughness={0.4} />
            </mesh>
          </group>
        );
      })}
      <mesh position={[0, 0.035, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[23.45, 24.55, 96]} />
        <meshBasicMaterial color="#062A2B" transparent opacity={0.85} side={THREE.DoubleSide} />
      </mesh>

      {DESTINATIONS.map((destination) => (
        <DestinationStructure
          key={destination.id}
          destination={destination}
          label={labels[destination.id] ?? destination.id}
          isNear={nearDestinationId === destination.id}
          isVisited={visited.includes(destination.id)}
          onSelect={selectDestination}
        />
      ))}

      <CameraRig />
    </>
  );
}

export default OrbitalStation;
