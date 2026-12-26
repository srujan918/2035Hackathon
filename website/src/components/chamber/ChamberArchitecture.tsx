"use client";

import { useMemo } from "react";
import * as THREE from "three";
import {
  createArchitecturalStoneMaps,
  createOculusDiffuserTexture,
} from "./materials";

const CHAMBER_RADIUS = 6.2;
const WALL_HEIGHT = 3.28;

/**
 * Renders the enclosed circular architectural research chamber:
 * - Concentric dark matte basalt stone floor tiles with brushed metallic inlay trims
 * - Continuous 360-degree smooth curved charcoal architectural wall with panel reveals
 *   and understated recessed vertical architectural light coves along the rear arc
 * - Large circular recessed ceiling oculus light
 */
export function ChamberArchitecture() {
  const textures = useMemo(() => {
    const floorMaps = createArchitecturalStoneMaps("#222730", 16, 512, 5);
    const wallMaps = createArchitecturalStoneMaps("#2a303b", 13, 512, 6);
    const wallPanelAltMaps = createArchitecturalStoneMaps("#242a34", 10, 512, 6);
    const oculusDiffuser = createOculusDiffuserTexture();
    return { floorMaps, wallMaps, wallPanelAltMaps, oculusDiffuser };
  }, []);

  // Concentric floor ring radii with subtle natural stone tonal variation
  const floorRings = useMemo(
    () => [
      { inner: 0.0, outer: 1.38, y: 0.0, tint: "#e8ecf2", rough: 0.80 },
      { inner: 1.405, outer: 2.78, y: 0.002, tint: "#dce2eb", rough: 0.84 },
      { inner: 2.805, outer: 4.38, y: 0.004, tint: "#e4e9f0", rough: 0.82 },
      { inner: 4.405, outer: CHAMBER_RADIUS, y: 0.006, tint: "#d6dce5", rough: 0.86 },
    ],
    []
  );

  // Radial seam angles across the outer concentric stone rings
  const radialSeams = useMemo(() => {
    const angles: number[] = [];
    const count = 12;
    for (let i = 0; i < count; i++) {
      angles.push((i * Math.PI * 2) / count);
    }
    return angles;
  }, []);

  // Continuous 360-degree vertical architectural panel shadow-seam reveals (16 bays)
  const wallPanelSeams = useMemo(() => {
    const count = 16;
    const angles: number[] = [];
    for (let i = 0; i < count; i++) {
      angles.push((i * Math.PI * 2) / count);
    }
    return angles;
  }, []);

  // Subtle recessed vertical architectural light coves behind the workstation (-Z arc)
  const recessedVerticalLights = useMemo(
    () => [
      Math.PI - 0.85,
      Math.PI - 0.51,
      Math.PI - 0.17,
      Math.PI + 0.17,
      Math.PI + 0.51,
      Math.PI + 0.85,
    ],
    []
  );

  return (
    <group name="chamber-architecture">
      {/* Recessed dark joint base underneath concentric floor slabs */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.008, 0]} receiveShadow>
        <circleGeometry args={[CHAMBER_RADIUS + 0.1, 96]} />
        <meshStandardMaterial color="#0b0d11" roughness={0.95} metalness={0.1} />
      </mesh>

      {/* Large concentric circular matte stone floor tiles */}
      {floorRings.map((ring, idx) => (
        <mesh
          key={idx}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, ring.y, 0]}
          receiveShadow
        >
          {ring.inner === 0 ? (
            <circleGeometry args={[ring.outer, 96]} />
          ) : (
            <ringGeometry args={[ring.inner, ring.outer, 96]} />
          )}
          <meshStandardMaterial
            map={textures.floorMaps.map}
            roughnessMap={textures.floorMaps.roughnessMap}
            bumpMap={textures.floorMaps.bumpMap}
            bumpScale={0.004}
            color={ring.tint}
            roughness={ring.rough}
            metalness={0.06}
            envMapIntensity={0.34}
          />
        </mesh>
      ))}

      {/* Subtle flush brushed-metallic inlay trims between concentric floor zones */}
      {[1.392, 2.792, 4.392].map((r, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.0052, 0]}>
          <ringGeometry args={[r - 0.011, r + 0.011, 96]} />
          <meshStandardMaterial color="#454d5b" roughness={0.38} metalness={0.72} />
        </mesh>
      ))}

      {/* Subtle radial joint lines on outer stone rings */}
      {radialSeams.map((angle, idx) => (
        <mesh
          key={idx}
          position={[
            Math.sin(angle) * 3.78,
            0.0065,
            Math.cos(angle) * 3.78,
          ]}
          rotation={[0, angle, 0]}
        >
          <boxGeometry args={[0.012, 0.002, 4.75]} />
          <meshStandardMaterial color="#0c0e12" roughness={0.9} metalness={0.2} />
        </mesh>
      ))}

      {/* Continuous 360-degree smooth curved charcoal architectural wall */}
      <mesh position={[0, WALL_HEIGHT / 2, 0]} receiveShadow>
        <cylinderGeometry
          args={[CHAMBER_RADIUS, CHAMBER_RADIUS, WALL_HEIGHT, 128, 1, true]}
        />
        <meshStandardMaterial
          map={textures.wallMaps.map}
          roughnessMap={textures.wallMaps.roughnessMap}
          bumpMap={textures.wallMaps.bumpMap}
          bumpScale={0.0025}
          color="#ffffff"
          roughness={0.80}
          metalness={0.09}
          side={THREE.BackSide}
          envMapIntensity={0.44}
        />
      </mesh>

      {/* Subtle architectural graphite lower dado band around the entire 360-degree perimeter */}
      <mesh position={[0, 0.24, 0]} receiveShadow>
        <cylinderGeometry
          args={[
            CHAMBER_RADIUS - 0.012,
            CHAMBER_RADIUS - 0.012,
            0.48,
            128,
            1,
            true,
          ]}
        />
        <meshStandardMaterial
          map={textures.wallPanelAltMaps.map}
          roughnessMap={textures.wallPanelAltMaps.roughnessMap}
          color="#d8dfe8"
          roughness={0.84}
          metalness={0.12}
          side={THREE.BackSide}
          envMapIntensity={0.40}
        />
      </mesh>

      {/* Subtle horizontal brushed-graphite reveal trim capping the lower architectural plinth */}
      <mesh position={[0, 0.482, 0]}>
        <cylinderGeometry
          args={[
            CHAMBER_RADIUS - 0.016,
            CHAMBER_RADIUS - 0.016,
            0.018,
            128,
            1,
            true,
          ]}
        />
        <meshStandardMaterial
          color="#3b434f"
          roughness={0.42}
          metalness={0.72}
          side={THREE.BackSide}
        />
      </mesh>

      {/* Subtle upper ceiling-wall shadow reveal band */}
      <mesh position={[0, WALL_HEIGHT - 0.04, 0]}>
        <cylinderGeometry
          args={[
            CHAMBER_RADIUS - 0.014,
            CHAMBER_RADIUS - 0.014,
            0.08,
            128,
            1,
            true,
          ]}
        />
        <meshStandardMaterial
          color="#161a21"
          roughness={0.75}
          metalness={0.22}
          side={THREE.BackSide}
        />
      </mesh>

      {/* Evenly spaced vertical architectural panel shadow reveals (16 bays around full chamber) */}
      {wallPanelSeams.map((angle, idx) => (
        <mesh
          key={idx}
          position={[
            Math.sin(angle) * (CHAMBER_RADIUS - 0.015),
            WALL_HEIGHT / 2,
            Math.cos(angle) * (CHAMBER_RADIUS - 0.015),
          ]}
          rotation={[0, angle, 0]}
        >
          <boxGeometry args={[0.022, WALL_HEIGHT - 0.14, 0.024]} />
          <meshStandardMaterial color="#14181f" roughness={0.68} metalness={0.32} />
        </mesh>
      ))}

      {/* Understated recessed vertical architectural light coves on the curved rear wall */}
      {recessedVerticalLights.map((angle, idx) => (
        <group
          key={idx}
          position={[
            Math.sin(angle) * (CHAMBER_RADIUS - 0.016),
            1.78,
            Math.cos(angle) * (CHAMBER_RADIUS - 0.016),
          ]}
          rotation={[0, angle, 0]}
        >
          {/* Dark anodized metallic recess bezel flanking the slit */}
          <mesh position={[0, 0, -0.008]}>
            <boxGeometry args={[0.072, 2.34, 0.018]} />
            <meshStandardMaterial color="#191e26" roughness={0.5} metalness={0.55} />
          </mesh>
          {/* Fine brushed metallic inner frame */}
          <mesh position={[0, 0, -0.014]}>
            <boxGeometry args={[0.036, 2.30, 0.010]} />
            <meshStandardMaterial color="#373f4b" roughness={0.38} metalness={0.72} />
          </mesh>
          {/* Restrained cool-neutral recessed vertical luminous slit */}
          <mesh position={[0, 0, -0.018]}>
            <boxGeometry args={[0.015, 2.26, 0.006]} />
            <meshStandardMaterial
              color="#c8d4e0"
              emissive="#a6b9cc"
              emissiveIntensity={0.48}
              roughness={0.85}
            />
          </mesh>
        </group>
      ))}

      {/* Continuous perimeter floor skirting shadow reveal */}
      <mesh position={[0, 0.035, 0]}>
        <cylinderGeometry
          args={[
            CHAMBER_RADIUS - 0.018,
            CHAMBER_RADIUS - 0.018,
            0.07,
            128,
            1,
            true,
          ]}
        />
        <meshStandardMaterial color="#0e1116" roughness={0.62} metalness={0.4} side={THREE.BackSide} />
      </mesh>

      {/* Ceiling & Large Circular Recessed Ceiling Light */}
      <group name="circular-ceiling">
        {/* Outer ceiling ring plane (r = 3.35m to 6.35m) */}
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, WALL_HEIGHT, 0]} receiveShadow>
          <ringGeometry args={[3.35, CHAMBER_RADIUS + 0.15, 96]} />
          <meshStandardMaterial color="#252b35" roughness={0.78} metalness={0.14} />
        </mesh>

        {/* Recessed circular oculus vertical collar */}
        <mesh position={[0, WALL_HEIGHT + 0.19, 0]}>
          <cylinderGeometry args={[3.35, 3.35, 0.38, 96, 1, true]} />
          <meshStandardMaterial
            color="#3e4756"
            emissive="#647589"
            emissiveIntensity={0.18}
            roughness={0.58}
            metalness={0.28}
            side={THREE.BackSide}
          />
        </mesh>

        {/* Muted metallic architectural bezel ring framing the oculus */}
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, WALL_HEIGHT - 0.015, 0]}>
          <torusGeometry args={[3.35, 0.055, 24, 96]} />
          <meshStandardMaterial color="#586170" roughness={0.34} metalness={0.76} />
        </mesh>

        {/* Secondary inner diffuser step ring for soft indirect cove transition */}
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, WALL_HEIGHT + 0.28, 0]}>
          <torusGeometry args={[2.86, 0.032, 16, 96]} />
          <meshStandardMaterial color="#48515e" roughness={0.42} metalness={0.66} />
        </mesh>

        {/* Controlled cool-neutral recessed circular luminous diffuser (radial falloff, zero overexposure) */}
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, WALL_HEIGHT + 0.36, 0]}>
          <circleGeometry args={[3.34, 96]} />
          <meshStandardMaterial
            map={textures.oculusDiffuser}
            emissiveMap={textures.oculusDiffuser}
            color="#b9c6d4"
            emissive="#9badbf"
            emissiveIntensity={0.56}
            roughness={0.94}
            metalness={0.0}
          />
        </mesh>

        {/* Subtle recessed concentric architectural ring rib inside the oculus */}
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, WALL_HEIGHT + 0.345, 0]}>
          <ringGeometry args={[1.72, 1.78, 96]} />
          <meshStandardMaterial color="#505a68" roughness={0.44} metalness={0.6} />
        </mesh>
      </group>
    </group>
  );
}
