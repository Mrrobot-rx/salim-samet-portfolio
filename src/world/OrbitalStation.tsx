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
import { robotPosition, useWorldStore } from './gameStore';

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
  ctx.font = '600 34px "Space Grotesk", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 256, 66);
  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 4;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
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

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (planet.current) planet.current.rotation.y = t * 0.012;
    if (atmosphere.current) atmosphere.current.rotation.y = t * 0.016;
    if (ring.current) ring.current.rotation.z = t * 0.03;
  });

  return (
    <group position={[-72, 21, -118]}>
      <mesh ref={planet}>
        <sphereGeometry args={[21, quality === 'high' ? 48 : 28, quality === 'high' ? 48 : 28]} />
        <meshStandardMaterial color="#0B3D42" roughness={0.82} metalness={0.08} />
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
    </group>
  );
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

function CameraRig() {
  const target = useMemo(() => new THREE.Vector3(0, 2.1, 9), []);
  const desired = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ camera }, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    target.set(robotPosition.x, 2.05, robotPosition.z);
    desired.set(
      robotPosition.x * 0.92,
      7.2,
      robotPosition.z + 10.5,
    );
    const lerp = 1 - Math.exp(-delta * 3.2);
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

      <Hub label={hubLabel} />

      {/* spokes and outer ring paths */}
      {DESTINATIONS.map((destination) => {
        const angle = Math.atan2(destination.position[2], destination.position[0]);
        const midX = destination.position[0] * 0.55;
        const midZ = destination.position[2] * 0.55;
        return (
          <group key={`path-${destination.id}`}>
            <mesh position={[midX, 0.035, midZ]} rotation={[-Math.PI / 2, 0, -angle]}>
              <planeGeometry args={[17.5, 0.34]} />
              <meshBasicMaterial color={destination.accentHex} transparent opacity={0.34} />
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
