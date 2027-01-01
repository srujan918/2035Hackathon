"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { createParticleSpriteTexture } from "./materials";

const BRAIN_GLB_PATH = "/models/fsaverage-brain.glb";
// Scaled ~23% larger (0.00290 vs 0.00235) for clear default-camera recognition (~0.50m x 0.43m)
const RAS_TO_METERS = 0.00290;
const THETA_BINS = 72;
const PHI_BINS = 36;

/**
 * Deterministic PRNG so anatomical particle sampling is reproducible across renders.
 */
function createRng(seedValue: number) {
  let seed = seedValue;
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

interface SampledPoint {
  rasX: number;
  rasY: number;
  rasZ: number;
  nx: number;
  ny: number;
  nz: number;
}

/**
 * Builds a cumulative triangle-area distribution for exact area-weighted surface sampling
 * on a Three.js BufferGeometry.
 */
function createTriangleAreaSampler(geometry: THREE.BufferGeometry) {
  const posAttr = geometry.attributes.position as THREE.BufferAttribute;
  const normAttr = geometry.attributes.normal as THREE.BufferAttribute | undefined;
  const indexAttr = geometry.index;

  const triCount = indexAttr ? Math.floor(indexAttr.count / 3) : Math.floor(posAttr.count / 3);
  const cdf = new Float64Array(triCount);
  const v0 = new THREE.Vector3();
  const v1 = new THREE.Vector3();
  const v2 = new THREE.Vector3();
  const e1 = new THREE.Vector3();
  const e2 = new THREE.Vector3();
  const cross = new THREE.Vector3();

  let totalArea = 0;
  for (let t = 0; t < triCount; t++) {
    const i0 = indexAttr ? indexAttr.getX(t * 3) : t * 3;
    const i1 = indexAttr ? indexAttr.getX(t * 3 + 1) : t * 3 + 1;
    const i2 = indexAttr ? indexAttr.getX(t * 3 + 2) : t * 3 + 2;

    v0.fromBufferAttribute(posAttr, i0);
    v1.fromBufferAttribute(posAttr, i1);
    v2.fromBufferAttribute(posAttr, i2);
    e1.subVectors(v1, v0);
    e2.subVectors(v2, v0);
    cross.crossVectors(e1, e2);
    totalArea += 0.5 * cross.length();
    cdf[t] = totalArea;
  }

  return (rand: () => number): SampledPoint => {
    const target = rand() * totalArea;
    let lo = 0;
    let hi = triCount - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (cdf[mid] < target) lo = mid + 1;
      else hi = mid;
    }

    const i0 = indexAttr ? indexAttr.getX(lo * 3) : lo * 3;
    const i1 = indexAttr ? indexAttr.getX(lo * 3 + 1) : lo * 3 + 1;
    const i2 = indexAttr ? indexAttr.getX(lo * 3 + 2) : lo * 3 + 2;

    let r1 = rand();
    let r2 = rand();
    if (r1 + r2 > 1) {
      r1 = 1 - r1;
      r2 = 1 - r2;
    }
    const r0 = 1 - r1 - r2;

    const rasX =
      posAttr.getX(i0) * r0 + posAttr.getX(i1) * r1 + posAttr.getX(i2) * r2;
    const rasY =
      posAttr.getY(i0) * r0 + posAttr.getY(i1) * r1 + posAttr.getY(i2) * r2;
    const rasZ =
      posAttr.getZ(i0) * r0 + posAttr.getZ(i1) * r1 + posAttr.getZ(i2) * r2;

    let nx = 0;
    let ny = 0;
    let nz = 1;
    if (normAttr) {
      nx = normAttr.getX(i0) * r0 + normAttr.getX(i1) * r1 + normAttr.getX(i2) * r2;
      ny = normAttr.getY(i0) * r0 + normAttr.getY(i1) * r1 + normAttr.getY(i2) * r2;
      nz = normAttr.getZ(i0) * r0 + normAttr.getZ(i1) * r1 + normAttr.getZ(i2) * r2;
      const len = Math.hypot(nx, ny, nz) || 1;
      nx /= len;
      ny /= len;
      nz /= len;
    }

    return { rasX, rasY, rasZ, nx, ny, nz };
  };
}

/**
 * Computes a spherical radial envelope grid around a cortical hemisphere centroid
 * so sampled points can distinguish gyral crowns from deep sulcal valleys.
 */
function buildHemisphereEnvelope(
  geometry: THREE.BufferGeometry,
  cx: number,
  cy: number,
  cz: number
): Float32Array {
  const posAttr = geometry.attributes.position as THREE.BufferAttribute;
  const maxR = new Float32Array(THETA_BINS * PHI_BINS);

  for (let i = 0; i < posAttr.count; i++) {
    const dx = posAttr.getX(i) - cx;
    const dy = posAttr.getY(i) - cy;
    const dz = posAttr.getZ(i) - cz;
    const r = Math.hypot(dx, dy, dz);
    if (r < 1e-4) continue;

    const theta = Math.atan2(dy, dx) + Math.PI; // [0, 2PI]
    const phi = Math.acos(THREE.MathUtils.clamp(dz / r, -1, 1)); // [0, PI]
    const tb = Math.min(THETA_BINS - 1, Math.floor((theta / (Math.PI * 2)) * THETA_BINS));
    const pb = Math.min(PHI_BINS - 1, Math.floor((phi / Math.PI) * PHI_BINS));
    const idx = pb * THETA_BINS + tb;
    if (r > maxR[idx]) maxR[idx] = r;
  }

  return maxR;
}

function rasToThree(rasX: number, rasY: number, rasZ: number): [number, number, number] {
  // tkrRAS: X = Left->Right, Y = Posterior->Anterior, Z = Inferior->Superior
  // Three.js: X = Left->Right, Y = Up, Z = Posterior->Anterior
  return [
    rasX * RAS_TO_METERS,
    (rasZ + 8) * RAS_TO_METERS,
    (rasY + 14) * RAS_TO_METERS,
  ];
}

/**
 * Separate scientific exhibit on the right side of the chamber:
 * - Architectural charcoal pedestal + small transparent glass display case
 * - Anatomical particle brain sampled directly from FreeSurfer fsaverage surfaces
 *   (Cortex_L, Cortex_R, Cerebellum_L, Cerebellum_R, BrainStem —
 *    derived from FreeSurfer's fsaverage subject: Fischl et al., HBM 1999; Neuron 2002)
 * - Preserves clear left/right hemispheres, longitudinal fissure, cortical folds,
 *   cerebellum, and brainstem with delicate interior neural links and subtle idle drift
 */
export function ParticleBrainExhibit({
  position = [2.28, 0, -0.45],
  rotationY = -0.48,
}: {
  position?: [number, number, number];
  rotationY?: number;
}) {
  const pointsRef = useRef<THREE.Points>(null);
  const linesRef = useRef<THREE.LineSegments>(null);
  const lineMatRef = useRef<THREE.LineBasicMaterial>(null);
  const exhibitLightRef = useRef<THREE.PointLight>(null);
  const plinthRingMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const spriteTexture = useMemo(() => createParticleSpriteTexture(), []);
  const { scene: brainGlbScene } = useGLTF(BRAIN_GLB_PATH);

  const {
    particlePositions,
    basePositions,
    particleColors,
    baseColors,
    linePositions,
  } = useMemo(() => {
    const rand = createRng(2035);

    const getGeometry = (meshName: string): THREE.BufferGeometry | null => {
      const obj = brainGlbScene.getObjectByName(meshName);
      return obj instanceof THREE.Mesh ? obj.geometry : null;
    };

    const cortexL = getGeometry("Cortex_L");
    const cortexR = getGeometry("Cortex_R");
    const cerebellumL = getGeometry("Cerebellum_L");
    const cerebellumR = getGeometry("Cerebellum_R");
    const brainStem = getGeometry("BrainStem");

    const posList: number[] = [];
    const colList: number[] = [];
    const nodes: THREE.Vector3[] = [];

    const cCrown = new THREE.Color("#ece8de");
    const cWall = new THREE.Color("#bbc7d6");
    const cSulcus = new THREE.Color("#3b4654");
    const cCerebBright = new THREE.Color("#d8dfe6");
    const cCerebDark = new THREE.Color("#4e5b6b");
    const cStem = new THREE.Color("#a0aec0");

    const pushPoint = (
      rasX: number,
      rasY: number,
      rasZ: number,
      col: THREE.Color,
      jitter = 0
    ) => {
      const [tx, ty, tz] = rasToThree(
        rasX + (jitter ? (rand() - 0.5) * jitter : 0),
        rasY + (jitter ? (rand() - 0.5) * jitter : 0),
        rasZ + (jitter ? (rand() - 0.5) * jitter : 0)
      );
      posList.push(tx, ty, tz);
      colList.push(col.r, col.g, col.b);
      return new THREE.Vector3(tx, ty, tz);
    };

    // 1. Sample Bilateral Cerebral Cortex with true gyral/sulcal depth contrast
    const sampleCorticalHemisphere = (
      geom: THREE.BufferGeometry | null,
      sideSign: -1 | 1,
      hemiCx: number
    ) => {
      if (!geom) return;
      const sample = createTriangleAreaSampler(geom);
      const hemiCy = -16;
      const hemiCz = 14;
      const envelope = buildHemisphereEnvelope(geom, hemiCx, hemiCy, hemiCz);

      let kept = 0;
      let attempts = 0;
      const targetCount = 5800;
      while (kept < targetCount && attempts < targetCount * 3.2) {
        attempts++;
        const pt = sample(rand);

        // Keep deep flat medial callosal cut sparse so the longitudinal fissure stays open and crisp
        const nearMidlineWall =
          Math.abs(pt.rasX) < 5.5 && pt.rasZ < 24 && pt.nx * sideSign < -0.28;
        if (nearMidlineWall && rand() > 0.14) continue;

        const dx = pt.rasX - hemiCx;
        const dy = pt.rasY - hemiCy;
        const dz = pt.rasZ - hemiCz;
        const r = Math.hypot(dx, dy, dz) || 1;

        const theta = Math.atan2(dy, dx) + Math.PI;
        const phi = Math.acos(THREE.MathUtils.clamp(dz / r, -1, 1));
        const tb = Math.min(THETA_BINS - 1, Math.floor((theta / (Math.PI * 2)) * THETA_BINS));
        const pb = Math.min(PHI_BINS - 1, Math.floor((phi / Math.PI) * PHI_BINS));
        const maxR = envelope[pb * THETA_BINS + tb] || r;
        const sulcalDepth = Math.max(0, maxR - r);

        // Accentuate real cortical folds by keeping dense outer gyri and thinning deep sulcal troughs
        if (sulcalDepth > 9.5 && rand() > 0.24) continue;
        if (sulcalDepth > 4.5 && rand() > 0.72) continue;

        const outDot = (dx * pt.nx + dy * pt.ny + dz * pt.nz) / r;
        const crownFactor =
          THREE.MathUtils.clamp(1 - sulcalDepth / 10, 0, 1) * 0.74 +
          THREE.MathUtils.clamp((outDot + 0.2) / 1.2, 0, 1) * 0.26;

        const col = new THREE.Color();
        if (crownFactor > 0.58) {
          col.copy(cWall).lerp(cCrown, (crownFactor - 0.58) / 0.42);
        } else {
          col.copy(cSulcus).lerp(cWall, crownFactor / 0.58);
        }

        // Crisp highlight along the superior longitudinal fissure banks for hemisphere separation
        if (Math.abs(pt.rasX) > 4.0 && Math.abs(pt.rasX) < 13 && pt.rasZ > 22) {
          col.lerp(cCrown, 0.45);
        }

        // Slight lateral fissure offset (+/- 1.8mm) keeps left/right hemispheres cleanly separated
        const pVec = pushPoint(pt.rasX + sideSign * 1.8, pt.rasY, pt.rasZ, col, 0.3);
        kept++;

        if (sulcalDepth > 3 && sulcalDepth < 8.5 && rand() < 0.025 && nodes.length < 165) {
          nodes.push(pVec);
        }
      }
    };

    sampleCorticalHemisphere(cortexL, -1, -29);
    sampleCorticalHemisphere(cortexR, 1, 29);

    // 2. Sample Bilateral Cerebellum (posterior-inferior lobes with folia shading)
    const sampleCerebellum = (geom: THREE.BufferGeometry | null, cx: number) => {
      if (!geom) return;
      const sample = createTriangleAreaSampler(geom);
      for (let i = 0; i < 1350; i++) {
        const pt = sample(rand);
        const dx = pt.rasX - cx;
        const dy = pt.rasY + 60;
        const dz = pt.rasZ + 33;
        const len = Math.hypot(dx, dy, dz) || 1;
        const dot = THREE.MathUtils.clamp((dx * pt.nx + dy * pt.ny + dz * pt.nz) / len, 0, 1);
        const folia = 0.5 + 0.5 * Math.sin(pt.rasZ * 1.15);
        const col = new THREE.Color()
          .copy(cCerebDark)
          .lerp(cCerebBright, THREE.MathUtils.clamp(dot * 0.65 + folia * 0.35, 0, 1));
        const pVec = pushPoint(pt.rasX, pt.rasY, pt.rasZ, col, 0.25);
        if (rand() < 0.012 && nodes.length < 190) nodes.push(pVec);
      }
    };

    sampleCerebellum(cerebellumL, -25);
    sampleCerebellum(cerebellumR, 25);

    // 3. Sample BrainStem (pons & medulla descending inferiorly)
    if (brainStem) {
      const sample = createTriangleAreaSampler(brainStem);
      for (let i = 0; i < 800; i++) {
        const pt = sample(rand);
        const fade = THREE.MathUtils.clamp((pt.rasZ + 70) / 70, 0.32, 1);
        const col = new THREE.Color().copy(cSulcus).lerp(cStem, fade);
        pushPoint(pt.rasX, pt.rasY, pt.rasZ, col, 0.2);
      }
    }

    // 4. Delicate neural filament connections between selected cortical/cerebellar points
    const lineCoords: number[] = [];
    for (let i = 0; i < nodes.length; i++) {
      let connections = 0;
      for (let j = i + 1; j < nodes.length && connections < 2; j++) {
        const dist = nodes[i].distanceTo(nodes[j]);
        if (dist > 0.024 && dist < 0.058) {
          lineCoords.push(
            nodes[i].x,
            nodes[i].y,
            nodes[i].z,
            nodes[j].x,
            nodes[j].y,
            nodes[j].z
          );
          connections++;
        }
      }
    }

    const posArr = new Float32Array(posList);
    const colArr = new Float32Array(colList);
    return {
      particlePositions: posArr,
      basePositions: new Float32Array(posArr),
      particleColors: colArr,
      baseColors: new Float32Array(colArr),
      linePositions: new Float32Array(lineCoords),
    };
  }, [brainGlbScene]);

  const reducedMotionRef = useRef(false);

  // Track reduced-motion preference outside render via matchMedia listener
  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      reducedMotionRef.current = mq.matches;
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // Calm scientific museum exhibit: fixed cool silver + warm alabaster cortical palette
  // with subtle luminance breathing (no RGB hue cycling)
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const reduce = reducedMotionRef.current;
    const breath = reduce ? 1.0 : 0.94 + Math.sin(t * 0.65) * 0.06;

    if (pointsRef.current) {
      const attr = pointsRef.current.geometry.attributes.position as THREE.BufferAttribute;
      const arr = attr.array as Float32Array;
      const colAttr = pointsRef.current.geometry.attributes.color as THREE.BufferAttribute;
      const colArr = colAttr.array as Float32Array;

      for (let i = 0; i < arr.length; i += 3) {
        const bx = basePositions[i];
        const by = basePositions[i + 1];
        const bz = basePositions[i + 2];

        if (reduce) {
          arr[i] = bx;
          arr[i + 1] = by;
          arr[i + 2] = bz;
        } else {
          const pPhase = bx * 14 + by * 11 + bz * 9;
          const pulse = 1 + Math.sin(t * 0.58 + pPhase) * 0.0038;
          arr[i] = bx * pulse;
          arr[i + 1] = by * pulse + Math.sin(t * 0.44 + pPhase) * 0.0007;
          arr[i + 2] = bz * pulse;
        }

        colArr[i] = Math.min(1, baseColors[i] * breath);
        colArr[i + 1] = Math.min(1, baseColors[i + 1] * breath);
        colArr[i + 2] = Math.min(1, baseColors[i + 2] * breath);
      }
      attr.needsUpdate = true;
      colAttr.needsUpdate = true;
      const gentleYaw = reduce ? 0 : Math.sin(t * 0.12) * 0.035;
      pointsRef.current.rotation.y = gentleYaw;
      if (linesRef.current) {
        linesRef.current.rotation.y = gentleYaw;
      }
    }
    if (lineMatRef.current) {
      lineMatRef.current.opacity = reduce ? 0.14 : 0.13 + Math.sin(t * 0.65) * 0.025;
    }
    if (exhibitLightRef.current) {
      exhibitLightRef.current.intensity = reduce ? 0.36 : 0.34 + Math.sin(t * 0.65) * 0.04;
    }
    if (plinthRingMatRef.current) {
      plinthRingMatRef.current.emissiveIntensity = reduce ? 0.14 : 0.12 + Math.sin(t * 0.65) * 0.03;
    }
  });

  // Display case dimensions: slightly roomier frameless vitrine on pedestal top at y = 0.90m
  const caseW = 0.76;
  const caseH = 0.78;
  const caseCenterY = 0.90 + caseH / 2;
  // Orient brain model's anterior (+Z local) toward room -X (LEFT side of the chamber)
  const localLeftFacingYaw = -Math.PI / 2 - rotationY;

  return (
    <group position={position} rotation={[0, rotationY, 0]} name="particle-brain-exhibit">
      {/* Architectural Charcoal Stone Pedestal */}
      <mesh position={[0, 0.44, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.42, 0.47, 0.88, 48]} />
        <meshStandardMaterial color="#1f242c" roughness={0.78} metalness={0.16} />
      </mesh>

      {/* Recessed metallic base reveal */}
      <mesh position={[0, 0.015, 0]} receiveShadow>
        <cylinderGeometry args={[0.48, 0.48, 0.03, 48]} />
        <meshStandardMaterial color="#38404d" roughness={0.4} metalness={0.72} />
      </mesh>

      {/* Brushed silver top cap collar supporting glass vitrine */}
      <mesh position={[0, 0.89, 0]} castShadow receiveShadow>
        <boxGeometry args={[caseW + 0.036, 0.024, caseW + 0.036]} />
        <meshStandardMaterial color="#424a57" roughness={0.35} metalness={0.76} />
      </mesh>

      {/* Subtle inner dark recess disk beneath the suspended particle brain */}
      <mesh position={[0, 0.903, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.27, 48]} />
        <meshStandardMaterial color="#0d1117" roughness={0.65} metalness={0.35} />
      </mesh>

      {/* Restrained brushed-titanium inner vitrine perimeter ring */}
      <mesh position={[0, 0.904, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.265, 0.275, 48]} />
        <meshStandardMaterial
          ref={plinthRingMatRef}
          color="#96a4b5"
          emissive="#7e8fa3"
          emissiveIntensity={0.14}
          roughness={0.38}
          metalness={0.72}
        />
      </mesh>

      {/* Subtle restrained cool museum illumination inside vitrine */}
      <pointLight
        ref={exhibitLightRef}
        position={[0, caseCenterY, 0]}
        intensity={0.36}
        distance={1.65}
        decay={1.8}
        color="#dce6f0"
      />

      {/* Frameless Museum Glass Display Enclosure (rear-only slim supports, clear unobstructed front) */}
      <group position={[0, caseCenterY, 0]}>
        {/* Ultra-clear low-iron museum glass enclosure with subtle specular reflections */}
        <mesh>
          <boxGeometry args={[caseW, caseH, caseW]} />
          <meshPhysicalMaterial
            color="#dce8f4"
            transparent
            opacity={0.052}
            roughness={0.03}
            metalness={0.04}
            ior={1.52}
            reflectivity={0.86}
            clearcoat={0.92}
            clearcoatRoughness={0.04}
            envMapIntensity={1.18}
            depthWrite={false}
          />
        </mesh>

        {/* Two ultra-slim brushed metallic structural spines strictly at the REAR corners (-Z) */}
        {[
          [-caseW / 2, -caseW / 2],
          [caseW / 2, -caseW / 2],
        ].map(([x, z], idx) => (
          <mesh key={idx} position={[x, 0, z]}>
            <boxGeometry args={[0.0085, caseH, 0.0085]} />
            <meshStandardMaterial color="#4b5462" roughness={0.34} metalness={0.78} />
          </mesh>
        ))}

        {/* Slim lower & upper perimeter glass mounting channels (no vertical clutter across silhouette) */}
        <mesh position={[0, -caseH / 2 + 0.005, 0]}>
          <boxGeometry args={[caseW + 0.008, 0.010, caseW + 0.008]} />
          <meshStandardMaterial color="#343c48" roughness={0.38} metalness={0.76} />
        </mesh>
        <mesh position={[0, caseH / 2 + 0.005, 0]}>
          <boxGeometry args={[caseW + 0.010, 0.010, caseW + 0.010]} />
          <meshStandardMaterial color="#3a424f" roughness={0.36} metalness={0.78} />
        </mesh>
      </group>

      {/* Suspended Anatomical Particle Brain facing LEFT side of room (-X) */}
      <group position={[0, caseCenterY + 0.01, 0]} rotation={[0, localLeftFacingYaw, 0]}>
        <points ref={pointsRef}>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              args={[particlePositions, 3]}
            />
            <bufferAttribute attach="attributes-color" args={[particleColors, 3]} />
          </bufferGeometry>
          <pointsMaterial
            map={spriteTexture}
            size={0.0076}
            sizeAttenuation
            vertexColors
            transparent
            opacity={0.96}
            alphaTest={0.015}
            depthWrite={false}
            blending={THREE.NormalBlending}
          />
        </points>

        <lineSegments ref={linesRef}>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              args={[linePositions, 3]}
            />
          </bufferGeometry>
          <lineBasicMaterial
            ref={lineMatRef}
            color="#a9bacd"
            transparent
            opacity={0.14}
            depthWrite={false}
          />
        </lineSegments>
      </group>
    </group>
  );
}

useGLTF.preload(BRAIN_GLB_PATH);
