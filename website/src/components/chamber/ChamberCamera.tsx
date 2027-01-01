"use client";

import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import gsap from "gsap";
import * as THREE from "three";
import type { ChamberPhase } from "./chamberTypes";
import type { WakingCameraOffset } from "./WakingSequence";

// Seated human eye position centered on the console monitor while keeping keyboard,
// folded newspaper, and right-side particle brain exhibit naturally framed
export const SEATED_CAMERA_POSITION: [number, number, number] = [0, 1.25, 1.68];
export const SEATED_CAMERA_TARGET: [number, number, number] = [0, 1.02, -0.35];

const MONITOR_CENTER: [number, number, number] = [0, 1.11, 0.462];

const WORK_DIR = new THREE.Vector3();

export interface ChamberCameraProps {
  phase: ChamberPhase;
  cameraOffsetRef: React.RefObject<WakingCameraOffset>;
  zoomVeilOpacityRef: React.RefObject<number>;
  onEnterArchive: () => void;
}

/**
 * Seated first-person camera controller:
 * - Drives subtle waking-sequence head settling while waking
 * - Enables bounded seated look-around & zoom OrbitControls during idle (never activates terminal)
 * - Smoothly frames keyboard + hands during `/start` command typing
 * - Smoothly zooms dead-center into the monitor and synchronizes the full-screen archive handoff
 */
export function ChamberCamera({
  phase,
  cameraOffsetRef,
  zoomVeilOpacityRef,
  onEnterArchive,
}: ChamberCameraProps) {
  const { camera, size } = useThree();
  const controlsRef = useRef<React.ComponentRef<typeof OrbitControls>>(null);
  const isPortrait = size.width > 0 && size.height > 0 && size.width / size.height < 0.78;
  const idlePosX = SEATED_CAMERA_POSITION[0];
  const idlePosY = isPortrait ? 1.26 : SEATED_CAMERA_POSITION[1];
  const idlePosZ = isPortrait ? 1.70 : SEATED_CAMERA_POSITION[2];
  const idleTargetX = isPortrait ? 0.18 : SEATED_CAMERA_TARGET[0];
  const idleTargetY = SEATED_CAMERA_TARGET[1];
  const idleTargetZ = SEATED_CAMERA_TARGET[2];

  const scriptedCamRef = useRef({
    px: SEATED_CAMERA_POSITION[0],
    py: SEATED_CAMERA_POSITION[1],
    pz: SEATED_CAMERA_POSITION[2],
    tx: SEATED_CAMERA_TARGET[0],
    ty: SEATED_CAMERA_TARGET[1],
    tz: SEATED_CAMERA_TARGET[2],
  });
  const onEnterArchiveRef = useRef(onEnterArchive);

  useEffect(() => {
    onEnterArchiveRef.current = onEnterArchive;
  }, [onEnterArchive]);

  // Coordinate scripted Stage 2 & Stage 3 camera transitions and clean returns to idle
  useEffect(() => {
    const camState = scriptedCamRef.current;

    if (phase === "idle") {
      zoomVeilOpacityRef.current = 0;
      camera.position.set(idlePosX, idlePosY, idlePosZ);
      camera.lookAt(idleTargetX, idleTargetY, idleTargetZ);
      const ctrl = controlsRef.current;
      if (ctrl) {
        ctrl.target.set(idleTargetX, idleTargetY, idleTargetZ);
        ctrl.update();
      }
      return;
    }

    if (phase !== "typing" && phase !== "zooming_in") {
      return;
    }

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (phase === "typing") {
      camState.px = camera.position.x;
      camState.py = camera.position.y;
      camState.pz = camera.position.z;
      const ctrl = controlsRef.current;
      camState.tx = ctrl ? ctrl.target.x : SEATED_CAMERA_TARGET[0];
      camState.ty = ctrl ? ctrl.target.y : SEATED_CAMERA_TARGET[1];
      camState.tz = ctrl ? ctrl.target.z : SEATED_CAMERA_TARGET[2];

      if (prefersReducedMotion) {
        camState.px = 0;
        camState.py = 1.24;
        camState.pz = 1.62;
        camState.tx = 0;
        camState.ty = 1.04;
        camState.tz = -0.35;
        return;
      }

      const ctx = gsap.context(() => {
        gsap.to(camState, {
          px: 0,
          py: 1.24,
          pz: 1.62,
          tx: 0,
          ty: 1.04,
          tz: -0.35,
          duration: 0.42,
          ease: "power2.out",
        });
      });

      return () => ctx.revert();
    }

    // Stage 3: Smoothly zoom straight into the centered monitor until screen fills viewport
    if (prefersReducedMotion) {
      const obj = { veil: 0 };
      const ctx = gsap.context(() => {
        gsap.to(obj, {
          veil: 1,
          duration: 0.28,
          ease: "power1.inOut",
          onUpdate: () => {
            zoomVeilOpacityRef.current = obj.veil;
          },
          onComplete: () => {
            onEnterArchiveRef.current();
          },
        });
      });
      return () => ctx.revert();
    }

    const veilObj = { veil: 0 };
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          onEnterArchiveRef.current();
        },
      });

      tl.to(
        camState,
        {
          px: MONITOR_CENTER[0],
          py: MONITOR_CENTER[1],
          pz: 0.67,
          tx: MONITOR_CENTER[0],
          ty: MONITOR_CENTER[1],
          tz: MONITOR_CENTER[2],
          duration: 1.48,
          ease: "power2.inOut",
        },
        0
      ).to(
        veilObj,
        {
          veil: 1,
          duration: 0.42,
          ease: "power2.in",
          onUpdate: () => {
            zoomVeilOpacityRef.current = veilObj.veil;
          },
        },
        1.06
      );
    });

    return () => {
      ctx.revert();
    };
  }, [
    phase,
    camera,
    zoomVeilOpacityRef,
    idlePosX,
    idlePosY,
    idlePosZ,
    idleTargetX,
    idleTargetY,
    idleTargetZ,
  ]);

  const isChamberActive =
    phase === "waking" ||
    phase === "idle" ||
    phase === "typing" ||
    phase === "zooming_in";

  useFrame((state) => {
    if (!isChamberActive) return;

    const cam = state.camera;
    if (!(cam instanceof THREE.PerspectiveCamera)) return;

    const { width, height } = state.size;
    if (width > 0 && height > 0) {
      const aspect = width / height;
      const desiredHalfHFovRad = THREE.MathUtils.degToRad(48.2);
      const portraitFovRad =
        2 * Math.atan(Math.tan(desiredHalfHFovRad) / Math.max(0.4, aspect));
      const targetFov =
        aspect >= 1.25
          ? 70
          : THREE.MathUtils.clamp(THREE.MathUtils.radToDeg(portraitFovRad), 70, 98);

      if (Math.abs(cam.fov - targetFov) > 0.1 || Math.abs(cam.aspect - aspect) > 0.002) {
        cam.aspect = aspect;
        cam.fov = targetFov;
        cam.updateProjectionMatrix();
      }
    }

    if (phase === "waking") {
      const off = cameraOffsetRef.current;
      cam.position.set(
        idlePosX + off.x,
        idlePosY + off.y,
        idlePosZ + off.z
      );
      WORK_DIR.set(idleTargetX, idleTargetY, idleTargetZ);
      WORK_DIR.y += Math.tan(off.pitch) * 2.0;
      cam.lookAt(WORK_DIR);
      cam.rotateZ(off.roll);
      return;
    }

    if (phase === "typing" || phase === "zooming_in") {
      const s = scriptedCamRef.current;
      cam.position.set(s.px, s.py, s.pz);
      cam.lookAt(s.tx, s.ty, s.tz);
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enabled={phase === "idle"}
      target={[idleTargetX, idleTargetY, idleTargetZ]}
      enablePan={false}
      enableZoom={true}
      zoomSpeed={0.68}
      enableDamping
      dampingFactor={0.055}
      rotateSpeed={0.38}
      minDistance={1.42}
      maxDistance={2.08}
      minPolarAngle={Math.PI * 0.38}
      maxPolarAngle={Math.PI * 0.52}
      minAzimuthAngle={-Math.PI * 0.2}
      maxAzimuthAngle={Math.PI * 0.2}
    />
  );
}
