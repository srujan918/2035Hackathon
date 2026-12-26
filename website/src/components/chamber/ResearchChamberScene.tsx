"use client";

import { Suspense, useCallback, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { ChamberArchitecture } from "./ChamberArchitecture";
import { ChamberCamera, SEATED_CAMERA_POSITION } from "./ChamberCamera";
import { ChamberLighting } from "./ChamberLighting";
import { CentralWorkstation } from "./CentralWorkstation";
import { ParticleBrainExhibit } from "./ParticleBrainExhibit";
import { WakingSequence, type WakingCameraOffset } from "./WakingSequence";

/**
 * Signals readiness only after the Suspense subtree has mounted and painted
 * its first WebGL frames, preventing premature waking reveal or pops.
 */
function SceneReadyReporter({ onReady }: { onReady: () => void }) {
  const framesRef = useRef(0);
  const firedRef = useRef(false);

  useFrame(() => {
    if (firedRef.current) return;
    framesRef.current += 1;
    if (framesRef.current >= 2) {
      firedRef.current = true;
      onReady();
    }
  });

  return null;
}

/**
 * Full-viewport 3D Research Chamber scene combining architecture, lighting,
 * seated first-person camera framing, central workstation + folded newspaper,
 * particle brain exhibit, and the opening waking-up sequence.
 */
export function ResearchChamberScene() {
  const [sceneReady, setSceneReady] = useState(false);
  const [awake, setAwake] = useState(false);
  const cameraOffsetRef = useRef<WakingCameraOffset>({
    x: -0.015,
    y: -0.032,
    z: 0.025,
    pitch: -0.052,
    roll: 0.012,
  });

  const handleSceneReady = useCallback(() => {
    setSceneReady(true);
  }, []);

  const handleWakingComplete = useCallback(() => {
    setAwake(true);
  }, []);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-black">
      <Canvas
        shadows={{ type: THREE.PCFShadowMap }}
        dpr={[1, 2]}
        camera={{
          position: SEATED_CAMERA_POSITION,
          fov: 67,
          near: 0.08,
          far: 45,
        }}
        gl={{
          antialias: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
        }}
      >
        <Suspense fallback={null}>
          <ChamberLighting />
          <ChamberCamera awake={awake} cameraOffsetRef={cameraOffsetRef} />
          <ChamberArchitecture />
          <CentralWorkstation />
          <ParticleBrainExhibit position={[2.28, 0, -0.45]} rotationY={-0.48} />
          <SceneReadyReporter onReady={handleSceneReady} />
        </Suspense>
      </Canvas>

      <WakingSequence
        sceneReady={sceneReady}
        cameraOffsetRef={cameraOffsetRef}
        onComplete={handleWakingComplete}
      />
    </div>
  );
}
