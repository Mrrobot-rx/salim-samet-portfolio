/**
 * Robot Explorer — the visitor's avatar in the Digital World.
 *
 * Original procedural Three.js geometry only: no downloaded model, no
 * human likeness. Dark metal, teal emissives, lime accents, and a
 * geometric face display readable at mobile resolution.
 */
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { DESTINATIONS } from './destinations';
import { robotAnimation, robotPosition, triggerRobotAnimation, useWorldStore, worldInput } from './gameStore';

const BODY = '#18242B';
const DARK = '#0A1116';
const MID = '#2B3B45';
const TEAL = '#00D9C5';
const LIME = '#C7FF4A';
const ORANGE = '#FF713F';

export function RobotExplorer() {
  const root = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const armLeft = useRef<THREE.Group>(null);
  const armRight = useRef<THREE.Group>(null);
  const legLeft = useRef<THREE.Group>(null);
  const legRight = useRef<THREE.Group>(null);
  const eyeLeft = useRef<THREE.Mesh>(null);
  const eyeRight = useRef<THREE.Mesh>(null);
  const antennaTip = useRef<THREE.Mesh>(null);
  const state = useRef({
    heading: Math.PI,
    speed: 0,
    phase: 0,
    interactPulse: 0,
    greetPulse: 0,
    inspectPulse: 0,
    celebratePulse: 0,
    lookYaw: 0,
    lookPitch: 0,
    greeted: false,
  });

  const materials = useMemo(
    () => ({
      shell: new THREE.MeshStandardMaterial({ color: BODY, metalness: 0.72, roughness: 0.34 }),
      dark: new THREE.MeshStandardMaterial({ color: DARK, metalness: 0.62, roughness: 0.48 }),
      mid: new THREE.MeshStandardMaterial({ color: MID, metalness: 0.58, roughness: 0.4 }),
      teal: new THREE.MeshStandardMaterial({
        color: TEAL,
        emissive: TEAL,
        emissiveIntensity: 2.2,
        metalness: 0.1,
        roughness: 0.25,
      }),
      lime: new THREE.MeshStandardMaterial({
        color: LIME,
        emissive: LIME,
        emissiveIntensity: 1.7,
        metalness: 0.1,
        roughness: 0.3,
      }),
      orange: new THREE.MeshStandardMaterial({
        color: ORANGE,
        emissive: ORANGE,
        emissiveIntensity: 1.5,
        metalness: 0.1,
        roughness: 0.3,
      }),
      visor: new THREE.MeshStandardMaterial({
        color: '#03191B',
        emissive: '#00D9C5',
        emissiveIntensity: 0.55,
        metalness: 0.2,
        roughness: 0.18,
      }),
    }),
    [],
  );

  useFrame((threeState, rawDelta) => {
    const group = root.current;
    if (!group) return;
    const delta = Math.min(rawDelta, 0.05);
    const t = threeState.clock.elapsedTime;
    const s = state.current;

    const keyboardX =
      (worldInput.right ? 1 : 0) - (worldInput.left ? 1 : 0);
    const keyboardY =
      (worldInput.forward ? 1 : 0) - (worldInput.back ? 1 : 0);
    let moveX = keyboardX + worldInput.joystickX;
    let moveY = keyboardY + worldInput.joystickY;
    const magnitude = Math.hypot(moveX, moveY);
    if (magnitude > 1) {
      moveX /= magnitude;
      moveY /= magnitude;
    }

    const isMoving = magnitude > 0.08;
    // Sprint when joystick pushed to its edge (touch) — analog magnitude.
    const sprintBoost = magnitude > 0.92 ? 1.45 : 1;
    const targetSpeed = isMoving ? 5.2 * sprintBoost : 0;
    s.speed += (targetSpeed - s.speed) * Math.min(1, delta * 8);

    if (worldInput.returnToHubQueued) {
      worldInput.returnToHubQueued = false;
      robotPosition.x = 0;
      robotPosition.z = 9;
      s.speed = 0;
      triggerRobotAnimation('greeting', 1.6);
    }

    // One-shot greeting on first mount so the explorer feels alive.
    if (!s.greeted) {
      s.greeted = true;
      triggerRobotAnimation('greeting', 2.2);
    }

    if (robotAnimation.timer > 0) {
      robotAnimation.timer = Math.max(0, robotAnimation.timer - delta);
      const env = Math.min(1, robotAnimation.timer * 2) * Math.min(1, (2.2 - robotAnimation.timer) * 3 + 0.4);
      if (robotAnimation.state === 'greeting') {
        s.greetPulse = Math.max(s.greetPulse, Math.min(1, env));
      } else if (robotAnimation.state === 'celebrating') {
        s.celebratePulse = Math.max(s.celebratePulse, Math.min(1, env));
      } else if (robotAnimation.state === 'inspecting') {
        s.inspectPulse = Math.max(s.inspectPulse, Math.min(1, env));
      } else if (robotAnimation.state === 'interacting') {
        s.interactPulse = Math.max(s.interactPulse, Math.min(1, env));
      }
      if (robotAnimation.timer === 0) robotAnimation.state = 'idle';
    }
    s.greetPulse = Math.max(0, s.greetPulse - delta * 1.4);
    s.celebratePulse = Math.max(0, s.celebratePulse - delta * 1.6);
    s.inspectPulse = Math.max(0, s.inspectPulse - delta * 1.2);

    // Robot faces travel direction while moving; while the user drags the
    // camera, movement input is interpreted relative to camera yaw.
    let desiredHeading = s.heading;
    if (isMoving) {
      desiredHeading = Math.atan2(moveX, moveY) + worldInput.cameraYaw + Math.PI;
    } else if (worldInput.cameraDragActive) {
      desiredHeading = worldInput.cameraYaw + Math.PI;
    }
    {
      let diff = desiredHeading - s.heading;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      const turnRate = isMoving ? 10 : 6;
      s.heading += diff * Math.min(1, delta * turnRate);
      if (isMoving) s.phase += delta * (8 + sprintBoost * 2.5);
    }

    let nextX = robotPosition.x + Math.sin(s.heading) * s.speed * delta;
    let nextZ = robotPosition.z + Math.cos(s.heading) * s.speed * delta;
    const distance = Math.hypot(nextX, nextZ);
    if (distance > 28.5) {
      const scale = 28.5 / distance;
      nextX *= scale;
      nextZ *= scale;
    }
    robotPosition.x = nextX;
    robotPosition.z = nextZ;

    if (worldInput.interactQueued) {
      worldInput.interactQueued = false;
      s.interactPulse = 1;
      triggerRobotAnimation('inspecting', 1.4);
    }
    s.interactPulse = Math.max(0, s.interactPulse - delta * 2.2);
    s.lookYaw += (moveX * 0.28 - s.lookYaw) * Math.min(1, delta * 5);
    s.lookPitch += ((isMoving ? 0.08 : 0) + s.interactPulse * 0.12 + s.inspectPulse * 0.1 - s.lookPitch) *
      Math.min(1, delta * 5);

    // Contextual attention: near a destination, the head turns toward its
    // portal — the character "notices" what you're approaching.
    let destLookBias = 0;
    const nearId = useWorldStore.getState().nearDestinationId;
    if (nearId && !isMoving) {
      const dest = DESTINATIONS.find((d) => d.id === nearId);
      if (dest) {
        const dx = dest.position[0] - robotPosition.x;
        const dz = dest.position[2] - robotPosition.z;
        const worldHeadingToDest = Math.atan2(dx, dz);
        let diffToDest = worldHeadingToDest - s.heading;
        while (diffToDest > Math.PI) diffToDest -= Math.PI * 2;
        while (diffToDest < -Math.PI) diffToDest += Math.PI * 2;
        destLookBias = Math.max(-0.55, Math.min(0.55, diffToDest));
      }
    }

    const bob = isMoving
      ? Math.abs(Math.sin(s.phase)) * 0.09
      : Math.sin(t * 1.7) * 0.025 + s.celebratePulse * Math.abs(Math.sin(t * 7)) * 0.12;
    const walkSwing = Math.sin(s.phase) * Math.min(1, s.speed / 5) * 0.55;
    const idleArm = Math.sin(t * 1.7) * 0.05;
    const interactRaise = Math.sin(Math.min(1, s.interactPulse) * Math.PI) * 0.9;
    const greetWave = s.greetPulse * (0.85 + Math.sin(t * 11) * 0.35);
    const celebrateRaise = s.celebratePulse * 2.4;
    const listenTilt = robotAnimation.listening ? 0.22 : 0;

    group.position.set(robotPosition.x, 0, robotPosition.z);
    group.rotation.y = s.heading;

    if (body.current) {
      body.current.position.y = 0.08 + bob;
      body.current.rotation.z = isMoving ? Math.sin(s.phase) * 0.045 : Math.sin(t * 0.9) * 0.012;
      body.current.rotation.x = isMoving ? 0.07 : Math.sin(t * 1.3) * 0.012 + s.inspectPulse * 0.1;
    }
    if (head.current) {
      const idleSweep = !isMoving && s.greetPulse < 0.05 && !robotAnimation.listening
        ? Math.sin(t * 0.45) * 0.09
        : 0;
      head.current.rotation.y =
        s.lookYaw * (1 - s.inspectPulse * 0.4) + destLookBias + idleSweep;
      head.current.rotation.x = s.lookPitch + listenTilt;
      head.current.rotation.z = robotAnimation.listening ? Math.sin(t * 2.4) * 0.06 : 0;
    }
    if (armLeft.current) {
      armLeft.current.rotation.x = -walkSwing + idleArm - celebrateRaise * 0.7;
      armLeft.current.rotation.z = 0.18 + celebrateRaise * 0.35;
    }
    if (armRight.current) {
      armRight.current.rotation.x = walkSwing - idleArm - interactRaise - greetWave * 1.9 - celebrateRaise;
      armRight.current.rotation.z = -0.18 - interactRaise * 0.25 - greetWave * 0.5 - celebrateRaise * 0.3;
    }
    if (legLeft.current) legLeft.current.rotation.x = walkSwing;
    if (legRight.current) legRight.current.rotation.x = -walkSwing;

    const blink = Math.sin(t * 0.65) > 0.985 ? 0.18 : 1;
    const happy = 1 + s.interactPulse * 0.35 + s.greetPulse * 0.3 + s.celebratePulse * 0.45;
    const listenSquint = robotAnimation.listening ? 0.82 : 1;
    // Never close fully — at phone size a 0-scale blink reads as a black face.
    const eyeHeight = Math.max(0.35, blink * listenSquint);
    if (eyeLeft.current) eyeLeft.current.scale.set(happy, eyeHeight, 1);
    if (eyeRight.current) eyeRight.current.scale.set(happy, eyeHeight, 1);
    if (antennaTip.current) {
      const pulse = 1.7 + Math.sin(t * 3.2) * 0.45 + s.interactPulse * 1.4 + s.greetPulse * 1.2 + (robotAnimation.listening ? 1.6 : 0);
      antennaTip.current.scale.setScalar(1 + Math.sin(t * 3.2) * 0.08);
      const mat = antennaTip.current.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = pulse;
    }
  });

  return (
    <group ref={root} position={[robotPosition.x, 0, robotPosition.z]}>
      {/* soft ground contact shadow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]}>
        <circleGeometry args={[0.72, 24]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.38} depthWrite={false} />
      </mesh>

      <group ref={body}>
        {/* legs */}
        <group ref={legLeft} position={[-0.22, 0.72, 0]}>
          <mesh position={[0, -0.3, 0]} material={materials.dark}>
            <boxGeometry args={[0.24, 0.55, 0.3]} />
          </mesh>
          <mesh position={[0, -0.62, 0.05]} material={materials.mid}>
            <boxGeometry args={[0.3, 0.16, 0.46]} />
          </mesh>
          <mesh position={[0, -0.08, 0.17]} material={materials.teal}>
            <boxGeometry args={[0.16, 0.04, 0.02]} />
          </mesh>
        </group>
        <group ref={legRight} position={[0.22, 0.72, 0]}>
          <mesh position={[0, -0.3, 0]} material={materials.dark}>
            <boxGeometry args={[0.24, 0.55, 0.3]} />
          </mesh>
          <mesh position={[0, -0.62, 0.05]} material={materials.mid}>
            <boxGeometry args={[0.3, 0.16, 0.46]} />
          </mesh>
          <mesh position={[0, -0.08, 0.17]} material={materials.lime}>
            <boxGeometry args={[0.16, 0.04, 0.02]} />
          </mesh>
        </group>

        {/* pelvis + torso */}
        <mesh position={[0, 0.82, 0]} material={materials.dark}>
          <boxGeometry args={[0.62, 0.24, 0.42]} />
        </mesh>
        <mesh position={[0, 1.22, 0]} material={materials.shell}>
          <boxGeometry args={[0.78, 0.68, 0.52]} />
        </mesh>
        <mesh position={[0, 1.22, 0.275]} material={materials.dark}>
          <boxGeometry args={[0.54, 0.44, 0.03]} />
        </mesh>
        <mesh position={[0, 1.34, 0.3]} material={materials.teal}>
          <boxGeometry args={[0.3, 0.06, 0.02]} />
        </mesh>
        <mesh position={[-0.15, 1.18, 0.3]} material={materials.lime}>
          <boxGeometry args={[0.09, 0.09, 0.02]} />
        </mesh>
        <mesh position={[0.15, 1.18, 0.3]} material={materials.orange}>
          <boxGeometry args={[0.09, 0.09, 0.02]} />
        </mesh>
        <mesh position={[0, 1.0, 0.3]} material={materials.teal}>
          <boxGeometry args={[0.42, 0.035, 0.02]} />
        </mesh>

        {/* backpack power unit */}
        <mesh position={[0, 1.25, -0.36]} material={materials.dark}>
          <boxGeometry args={[0.52, 0.58, 0.2]} />
        </mesh>
        <mesh position={[-0.13, 1.32, -0.475]} material={materials.teal}>
          <boxGeometry args={[0.07, 0.3, 0.02]} />
        </mesh>
        <mesh position={[0.13, 1.32, -0.475]} material={materials.lime}>
          <boxGeometry args={[0.07, 0.3, 0.02]} />
        </mesh>

        {/* shoulders + arms */}
        <mesh position={[-0.5, 1.45, 0]} material={materials.mid}>
          <sphereGeometry args={[0.17, 12, 10]} />
        </mesh>
        <mesh position={[0.5, 1.45, 0]} material={materials.mid}>
          <sphereGeometry args={[0.17, 12, 10]} />
        </mesh>
        <group ref={armLeft} position={[-0.5, 1.42, 0]}>
          <mesh position={[0, -0.3, 0]} material={materials.shell}>
            <boxGeometry args={[0.2, 0.52, 0.24]} />
          </mesh>
          <mesh position={[0, -0.63, 0.02]} material={materials.dark}>
            <boxGeometry args={[0.22, 0.18, 0.26]} />
          </mesh>
          <mesh position={[0, -0.56, 0.16]} material={materials.teal}>
            <boxGeometry args={[0.12, 0.035, 0.02]} />
          </mesh>
        </group>
        <group ref={armRight} position={[0.5, 1.42, 0]}>
          <mesh position={[0, -0.3, 0]} material={materials.shell}>
            <boxGeometry args={[0.2, 0.52, 0.24]} />
          </mesh>
          <mesh position={[0, -0.63, 0.02]} material={materials.dark}>
            <boxGeometry args={[0.22, 0.18, 0.26]} />
          </mesh>
          <mesh position={[0, -0.56, 0.16]} material={materials.lime}>
            <boxGeometry args={[0.12, 0.035, 0.02]} />
          </mesh>
          {/* handheld scanner */}
          <mesh position={[0, -0.72, 0.14]} material={materials.mid}>
            <boxGeometry args={[0.14, 0.2, 0.08]} />
          </mesh>
          <mesh position={[0, -0.68, 0.19]} material={materials.teal}>
            <boxGeometry args={[0.08, 0.06, 0.02]} />
          </mesh>
        </group>

        {/* neck + head */}
        <mesh position={[0, 1.64, 0]} material={materials.dark}>
          <cylinderGeometry args={[0.16, 0.19, 0.18, 16]} />
        </mesh>
        <group ref={head} position={[0, 1.98, 0]}>
          <mesh material={materials.shell}>
            <boxGeometry args={[0.74, 0.58, 0.62]} />
          </mesh>
          <mesh position={[0, 0.02, 0.325]} material={materials.visor}>
            <boxGeometry args={[0.58, 0.36, 0.03]} />
          </mesh>
          <mesh ref={eyeLeft} position={[-0.15, 0.06, 0.35]} material={materials.teal}>
            <boxGeometry args={[0.13, 0.16, 0.02]} />
          </mesh>
          <mesh ref={eyeRight} position={[0.15, 0.06, 0.35]} material={materials.teal}>
            <boxGeometry args={[0.13, 0.16, 0.02]} />
          </mesh>
          <mesh position={[0, -0.13, 0.35]} material={materials.lime}>
            <boxGeometry args={[0.24, 0.035, 0.02]} />
          </mesh>
          <mesh position={[-0.4, 0.05, 0]} material={materials.orange}>
            <boxGeometry args={[0.05, 0.24, 0.28]} />
          </mesh>
          <mesh position={[0.4, 0.05, 0]} material={materials.orange}>
            <boxGeometry args={[0.05, 0.24, 0.28]} />
          </mesh>
          <mesh position={[0, 0.34, -0.08]} material={materials.mid}>
            <cylinderGeometry args={[0.035, 0.035, 0.34, 10]} />
          </mesh>
          <mesh ref={antennaTip} position={[0, 0.56, -0.08]} material={materials.teal.clone()}>
            <sphereGeometry args={[0.075, 14, 12]} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

export default RobotExplorer;
