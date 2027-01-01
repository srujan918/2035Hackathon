"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import gsap from "gsap";
import * as THREE from "three";
import {
  createArchitecturalStoneMaps,
  createBrushedMetalMaps,
} from "../materials";
import type { AugmentedStage } from "./augmentedScenarioData";

interface AugmentedHumanScene3DProps {
  visible: boolean;
  stage: AugmentedStage;
  accentHex?: string;
}

const STAGE_CAMERA_TARGETS: Record<
  AugmentedStage,
  { x: number; y: number; z: number; lookY: number }
> = {
  intro: { x: 0, y: 0.34, z: 4.35, lookY: 0.14 },
  memory: { x: -0.22, y: 0.30, z: 4.05, lookY: 0.16 },
  reasoning: { x: 0.0, y: 0.28, z: 3.92, lookY: 0.15 },
  perception: { x: 0.22, y: 0.30, z: 4.05, lookY: 0.16 },
  reflection: { x: 0, y: 0.38, z: 4.55, lookY: 0.12 },
};

/**
 * Quiet, architectural 2035 cognitive study wing framing The Augmented Human scenario.
 * Renders honed basalt flooring, curved mineral wall bays, recessed vertical light coves,
 * and a minimalist brushed-titanium inspection plinth with subtle stage-responsive framing.
 */
export function AugmentedHumanScene3D({
  visible,
  stage,
  accentHex = "#78cbbf",
}: AugmentedHumanScene3DProps) {
  const camStateRef = useRef({
    x: STAGE_CAMERA_TARGETS.intro.x,
    y: STAGE_CAMERA_TARGETS.intro.y,
    z: STAGE_CAMERA_TARGETS.intro.z,
    lookY: STAGE_CAMERA_TARGETS.intro.lookY,
  });
  const coveMatsRef = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const plinthAccentRef = useRef<THREE.MeshStandardMaterial>(null);

  const surfaceMaps = useMemo(() => {
    const floor = createArchitecturalStoneMaps("#161c26", 12, 512, 8);
    const wall = createArchitecturalStoneMaps("#1b222e", 11, 512, 7);
    const metal = createBrushedMetalMaps(512);
    return { floor, wall, metal };
  }, []);

  // Subtle camera & lighting shift when advancing across cognitive stages
  useEffect(() => {
    if (!visible) return;
    const target = STAGE_CAMERA_TARGETS[stage];
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      Object.assign(camStateRef.current, target);
      return;
    }

    const ctx = gsap.context(() => {
      gsap.to(camStateRef.current, {
        ...target,
        duration: 0.85,
        ease: "power2.inOut",
      });
    });

    return () => ctx.revert();
  }, [visible, stage]);

  useFrame((state) => {
    if (!visible) return;

    const cam = state.camera;
    const { width, height } = state.size;
    if (cam instanceof THREE.PerspectiveCamera && width > 0 && height > 0) {
      const aspect = width / height;
      const desiredFov = aspect >= 1.15 ? 44 : 52;
      if (
        Math.abs(cam.fov - desiredFov) > 0.1 ||
        Math.abs(cam.aspect - aspect) > 0.002
      ) {
        cam.aspect = aspect;
        cam.fov = desiredFov;
        cam.updateProjectionMatrix();
      }

      const c = camStateRef.current;
      cam.position.set(c.x, c.y, c.z);
      cam.lookAt(0, c.lookY, -1.8);
      cam.updateMatrixWorld();
    }

    const pulse = 0.5 + 0.5 * Math.sin(state.clock.elapsedTime * 0.8);
    for (const mat of coveMatsRef.current) {
      if (mat) {
        mat.emissiveIntensity = 0.34 + pulse * 0.08;
      }
    }
    if (plinthAccentRef.current) {
      const stageBoost = stage === "reflection" ? 0.56 : 0.38;
      plinthAccentRef.current.emissiveIntensity = stageBoost + pulse * 0.08;
    }
  });

  if (!visible) return null;

  return (
    <group name="augmented-human-wing">
      <fog attach="fog" args={["#0b0d11", 6.5, 19.5]} />
      <hemisphereLight args={["#c8d6e4", "#121720", 0.92]} />

      <spotLight
        position={[0, 3.65, 1.35]}
        angle={0.78}
        penumbra={0.92}
        intensity={17.5}
        distance={13}
        decay={1.4}
        color="#e8eef4"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
      />

      <pointLight
        position={[-2.9, 1.85, -3.7]}
        intensity={2.9}
        distance={9.5}
        decay={1.55}
        color={accentHex}
      />
      <pointLight
        position={[2.9, 1.85, -3.7]}
        intensity={2.6}
        distance={9.5}
        decay={1.55}
        color="#b8c4d4"
      />
      <pointLight
        position={[0, 2.35, -3.6]}
        intensity={2.4}
        distance={8.5}
        decay={1.6}
        color="#cfd6df"
      />

      {/* Curved dark architectural rotunda wall */}
      <mesh position={[0, 2.1, -2.0]} receiveShadow>
        <cylinderGeometry
          args={[8.6, 8.6, 8.2, 64, 1, true, Math.PI * 0.6, Math.PI * 0.8]}
        />
        <meshStandardMaterial
          map={surfaceMaps.wall.map}
          roughnessMap={surfaceMaps.wall.roughnessMap}
          bumpMap={surfaceMaps.wall.bumpMap}
          bumpScale={0.004}
          color="#dce4ee"
          roughness={0.82}
          metalness={0.09}
          side={THREE.BackSide}
        />
      </mesh>

      {/* Recessed vertical architectural wall slits */}
      {[-3.2, -1.6, 1.6, 3.2].map((x, idx) => (
        <mesh
          key={idx}
          position={[x, 1.65, -5.2 - Math.abs(x) * 0.14]}
          rotation={[0, -x * 0.08, 0]}
        >
          <planeGeometry args={[0.026, 4.6]} />
          <meshStandardMaterial
            ref={(el) => {
              coveMatsRef.current[idx] = el;
            }}
            color={accentHex}
            emissive={accentHex}
            emissiveIntensity={0.36}
          />
        </mesh>
      ))}

      {/* Honed basalt floor */}
      <mesh position={[0, -0.82, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[18, 84]} />
        <meshStandardMaterial
          map={surfaceMaps.floor.map}
          roughnessMap={surfaceMaps.floor.roughnessMap}
          bumpMap={surfaceMaps.floor.bumpMap}
          bumpScale={0.004}
          color="#d8e1ec"
          roughness={0.68}
          metalness={0.15}
          envMapIntensity={0.42}
        />
      </mesh>

      {/* Restrained central architectural observation plinth behind interactive stage */}
      <group position={[0, -0.82, -2.55]}>
        <mesh position={[0, 0.24, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[1.18, 1.24, 0.48, 48]} />
          <meshStandardMaterial
            roughnessMap={surfaceMaps.metal.roughnessMap}
            color="#202834"
            roughness={0.36}
            metalness={0.8}
          />
        </mesh>
        <mesh position={[0, 0.488, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.08, 1.12, 64]} />
          <meshStandardMaterial
            ref={plinthAccentRef}
            color={accentHex}
            emissive={accentHex}
            emissiveIntensity={0.4}
          />
        </mesh>
      </group>
    </group>
  );
}
