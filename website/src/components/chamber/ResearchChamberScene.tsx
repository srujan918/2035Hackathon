"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { ArchiveFolder3D } from "./ArchiveFolder3D";
import { ArchiveOverlay } from "./ArchiveOverlay";
import { AugmentedHumanScene3D } from "./augmented/AugmentedHumanScene3D";
import type { AugmentedStage } from "./augmented/augmentedScenarioData";
import { ChamberArchitecture } from "./ChamberArchitecture";
import { ChamberCamera, SEATED_CAMERA_POSITION } from "./ChamberCamera";
import { ChamberLighting } from "./ChamberLighting";
import { CentralWorkstation } from "./CentralWorkstation";
import { ParticleBrainExhibit } from "./ParticleBrainExhibit";
import type { ChamberPhase, PortalScenarioId } from "./chamberTypes";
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
 * Ensures WebGLRenderer backing dimensions and camera projection stay locked to the
 * actual rendered canvas container across rapid window resizes and browser zoom changes.
 */
function CanvasSizeSync({
  containerRef,
}: {
  containerRef: React.RefObject<HTMLDivElement | null>;
}) {
  const setSize = useThree((state) => state.setSize);
  const setDpr = useThree((state) => state.setDpr);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const syncSize = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (w <= 0 || h <= 0) return;

      const targetDpr = Math.min(Math.max(1, window.devicePixelRatio || 1), 2);
      setDpr(targetDpr);
      setSize(w, h);
    };

    syncSize();
    const observer = new ResizeObserver(syncSize);
    observer.observe(el);
    window.addEventListener("resize", syncSize);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", syncSize);
    };
  }, [containerRef, setSize, setDpr]);

  return null;
}

/**
 * Full-viewport 3D Research Chamber scene combining:
 * - Opening human waking-up sequence
 * - Interactive workstation monitor with `START` prompt -> `/start` execution
 * - Seamless camera transition into the full-screen 3D Human Futures Archive folder
 * - Continuous reversible transformation from archive folder -> three files -> three arched portals
 */
export function ResearchChamberScene() {
  const [sceneReady, setSceneReady] = useState(false);
  const [phase, setPhase] = useState<ChamberPhase>("waking");
  const [externalFolderHovered, setExternalFolderHovered] = useState(false);
  const [activePortalId, setActivePortalId] = useState<PortalScenarioId | null>(null);
  const [enteredScenarioId, setEnteredScenarioId] = useState<PortalScenarioId | null>(null);
  const [augmentedStage, setAugmentedStage] = useState<AugmentedStage>("intro");
  const cameraOffsetRef = useRef<WakingCameraOffset>({
    x: -0.015,
    y: -0.032,
    z: 0.025,
    pitch: -0.052,
    roll: 0.012,
  });
  const zoomVeilOpacityRef = useRef(0);
  const desktopPortalElsRef = useRef<Array<HTMLDivElement | null>>([null, null, null]);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleSceneReady = useCallback(() => {
    setSceneReady(true);
  }, []);

  const handleWakingComplete = useCallback(() => {
    setPhase("idle");
  }, []);

  const handleMonitorActivate = useCallback(() => {
    setPhase((prev) => (prev === "idle" ? "typing" : prev));
  }, []);

  const handleCommandExecuted = useCallback(() => {
    setPhase((prev) => (prev === "typing" ? "zooming_in" : prev));
  }, []);

  const handleEnterArchive = useCallback(() => {
    setEnteredScenarioId(null);
    setActivePortalId(null);
    setPhase((prev) => (prev === "zooming_in" ? "archive_folder" : prev));
  }, []);

  const handleFolderOpenStart = useCallback(() => {
    setExternalFolderHovered(false);
    setEnteredScenarioId(null);
    setPhase((prev) => (prev === "archive_folder" ? "opening_folder" : prev));
  }, []);

  const handleOpeningComplete = useCallback(() => {
    setPhase((prev) => (prev === "opening_folder" ? "three_realities" : prev));
  }, []);

  const handleReturnToPortals = useCallback(() => {
    setActivePortalId(null);
    setEnteredScenarioId(null);
    setAugmentedStage("intro");
    setPhase("three_realities");
  }, []);

  const handleReturnToArchive = useCallback(() => {
    setActivePortalId(null);
    setEnteredScenarioId(null);
    setAugmentedStage("intro");
    setPhase((prev) =>
      prev === "three_realities" || prev === "reality_view" ? "closing_folder" : prev
    );
  }, []);

  const handleClosingComplete = useCallback(() => {
    setPhase((prev) => (prev === "closing_folder" ? "archive_folder" : prev));
  }, []);

  const handleReturnToChamber = useCallback(() => {
    zoomVeilOpacityRef.current = 0;
    setActivePortalId(null);
    setEnteredScenarioId(null);
    setAugmentedStage("intro");
    setExternalFolderHovered(false);
    setPhase("idle");
  }, []);

  // Dedicated scenario-entry handlers for each of the three reality panels
  const handleEnterAugmentedScenario = useCallback(() => {
    setAugmentedStage("intro");
    setEnteredScenarioId("augmented");
    setPhase("reality_view");
  }, []);

  const handleEnterAdaptiveScenario = useCallback(() => {
    setEnteredScenarioId("adaptive");
    setPhase("reality_view");
  }, []);

  const handleEnterDependentScenario = useCallback(() => {
    setEnteredScenarioId("dependent");
    setPhase("reality_view");
  }, []);

  const handlePortalEnter = useCallback(
    (id: PortalScenarioId) => {
      if (phase !== "three_realities") return;
      if (id === "augmented") {
        handleEnterAugmentedScenario();
      } else if (id === "adaptive") {
        handleEnterAdaptiveScenario();
      } else {
        handleEnterDependentScenario();
      }
    },
    [
      phase,
      handleEnterAugmentedScenario,
      handleEnterAdaptiveScenario,
      handleEnterDependentScenario,
    ]
  );

  const isChamberView =
    phase === "waking" ||
    phase === "idle" ||
    phase === "typing" ||
    phase === "zooming_in";

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 m-0 h-[100svh] w-full max-w-none overflow-x-clip overflow-y-clip bg-void p-0"
    >
      <Canvas
        className="block h-full w-full"
        style={{ width: "100%", height: "100%", display: "block" }}
        resize={{ scroll: false, debounce: { scroll: 0, resize: 0 } }}
        shadows={{ type: THREE.PCFShadowMap }}
        dpr={[1, 2]}
        camera={{
          position: SEATED_CAMERA_POSITION,
          fov: 70,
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
          <CanvasSizeSync containerRef={containerRef} />
          <ChamberLighting isArchiveView={!isChamberView} />
          <ChamberCamera
            phase={phase}
            cameraOffsetRef={cameraOffsetRef}
            zoomVeilOpacityRef={zoomVeilOpacityRef}
            onEnterArchive={handleEnterArchive}
          />

          <group visible={isChamberView}>
            <ChamberArchitecture />
            <CentralWorkstation
              phase={phase}
              onMonitorActivate={handleMonitorActivate}
              onCommandExecuted={handleCommandExecuted}
            />
            <ParticleBrainExhibit position={[1.72, 0, -0.62]} rotationY={-0.44} />
          </group>

          <ArchiveFolder3D
            phase={phase}
            externalFolderHovered={externalFolderHovered}
            activePortalId={activePortalId}
            desktopPortalElsRef={desktopPortalElsRef}
            onFolderClick={handleFolderOpenStart}
            onOpeningComplete={handleOpeningComplete}
            onClosingComplete={handleClosingComplete}
            onActivePortalChange={setActivePortalId}
          />

          <AugmentedHumanScene3D
            visible={phase === "reality_view" && enteredScenarioId === "augmented"}
            stage={augmentedStage}
            accentHex="#78cbbf"
          />

          <SceneReadyReporter onReady={handleSceneReady} />
        </Suspense>
      </Canvas>

      <ArchiveOverlay
        phase={phase}
        zoomVeilOpacityRef={zoomVeilOpacityRef}
        desktopPortalElsRef={desktopPortalElsRef}
        activePortalId={activePortalId}
        enteredScenarioId={enteredScenarioId}
        augmentedStage={augmentedStage}
        onAugmentedStageChange={setAugmentedStage}
        onAccessibleStartClick={handleMonitorActivate}
        onFolderHoverChange={setExternalFolderHovered}
        onFolderOpenClick={handleFolderOpenStart}
        onActivePortalChange={setActivePortalId}
        onPortalEnter={handlePortalEnter}
        onReturnToPortals={handleReturnToPortals}
        onReturnToArchive={handleReturnToArchive}
        onReturnToChamber={handleReturnToChamber}
      />

      <WakingSequence
        sceneReady={sceneReady}
        cameraOffsetRef={cameraOffsetRef}
        onComplete={handleWakingComplete}
      />
    </div>
  );
}
