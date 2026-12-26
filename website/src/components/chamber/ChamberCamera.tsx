"use client";

import { useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import type { WakingCameraOffset } from "./WakingSequence";

// Seated human eye position in the research chair, looking forward across the workstation
// (ahead of backrest z=1.75m and well above seat/backrest so no chair geometry exposes)
export const SEATED_CAMERA_POSITION: [number, number, number] = [-0.02, 1.24, 1.66];
export const SEATED_CAMERA_TARGET: [number, number, number] = [0.24, 1.02, -0.35];

const BASE_POS = new THREE.Vector3(...SEATED_CAMERA_POSITION);
const BASE_TARGET = new THREE.Vector3(...SEATED_CAMERA_TARGET);
const WORK_DIR = new THREE.Vector3();

/**
 * Seated first-person camera controller:
 * - Applies subtle waking-sequence head settling offsets while waking
 * - Adapts vertical FOV smoothly across desktop, tablet, and narrow viewports
 * - Enables bounded seated head-look OrbitControls once awake
 */
export function ChamberCamera({
  awake,
  cameraOffsetRef,
}: {
  awake: boolean;
  cameraOffsetRef: React.RefObject<WakingCameraOffset>;
}) {
  useFrame((state) => {
    const cam = state.camera;
    if (!(cam instanceof THREE.PerspectiveCamera)) return;

    const { width, height } = state.size;
    if (width > 0 && height > 0) {
      const aspect = width / height;
      const desiredHalfHFovRad = THREE.MathUtils.degToRad(46.5);
      const portraitFovRad =
        2 * Math.atan(Math.tan(desiredHalfHFovRad) / Math.max(0.4, aspect));
      const targetFov =
        aspect >= 1.25
          ? 67
          : THREE.MathUtils.clamp(THREE.MathUtils.radToDeg(portraitFovRad), 68, 92);

      if (Math.abs(cam.fov - targetFov) > 0.1 || Math.abs(cam.aspect - aspect) > 0.002) {
        cam.aspect = aspect;
        cam.fov = targetFov;
        cam.updateProjectionMatrix();
      }
    }

    // While waking, drive subtle organic seated head-settling directly on the camera
    if (!awake) {
      const off = cameraOffsetRef.current;
      cam.position.set(
        BASE_POS.x + off.x,
        BASE_POS.y + off.y,
        BASE_POS.z + off.z
      );
      WORK_DIR.copy(BASE_TARGET);
      WORK_DIR.y += Math.tan(off.pitch) * 2.0;
      cam.lookAt(WORK_DIR);
      cam.rotateZ(off.roll);
    }
  });

  return (
    <OrbitControls
      enabled={awake}
      target={SEATED_CAMERA_TARGET}
      enablePan={false}
      enableZoom={false}
      enableDamping
      dampingFactor={0.055}
      rotateSpeed={0.38}
      minDistance={1.85}
      maxDistance={2.25}
      minPolarAngle={Math.PI * 0.38}
      maxPolarAngle={Math.PI * 0.54}
      minAzimuthAngle={-Math.PI * 0.18}
      maxAzimuthAngle={Math.PI * 0.18}
    />
  );
}
