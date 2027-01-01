"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import gsap from "gsap";
import * as THREE from "three";
import {
  PORTAL_SCENARIOS,
  type ChamberPhase,
  type PortalScenarioId,
} from "./chamberTypes";
import {
  createArchitecturalStoneMaps,
  createBrushedMetalMaps,
  createFolderEngravingTexture,
  createSmokedGlassMaps,
} from "./materials";

interface ArchiveFolder3DProps {
  phase: ChamberPhase;
  externalFolderHovered: boolean;
  activePortalId: PortalScenarioId | null;
  desktopPortalElsRef: React.RefObject<Array<HTMLDivElement | null>>;
  onFolderClick: () => void;
  onOpeningComplete: () => void;
  onClosingComplete: () => void;
  onActivePortalChange: (id: PortalScenarioId | null) => void;
}

const EQUAL_X_POSITIONS = [-1.56, 0.0, 1.56] as const;
const EQUAL_Z = -0.15;
const EQUAL_Y = 0.18;
const EQUAL_W = 1.24;
const EQUAL_H = 1.40;

const ACTIVE_W = 2.60;
const ACTIVE_H = 1.62;
const ACTIVE_Z = 0.28;
const ACTIVE_Y = 0.22;

const SIDE_X_MAG = 2.12;
const SIDE_W = 0.86;
const SIDE_H = 1.00;
const SIDE_Z = -0.45;
const SIDE_Y = 0.18;

const FLOOR_Y = -0.80;

const _projCorner = new THREE.Vector3();

interface PortalPose {
  x: number;
  y: number;
  z: number;
  w: number;
  h: number;
  opacityMul: number;
  inlayEmissive: number;
  glassEmissive: number;
}

function getEqualPose(idx: number): PortalPose {
  return {
    x: EQUAL_X_POSITIONS[idx],
    y: EQUAL_Y,
    z: EQUAL_Z,
    w: EQUAL_W,
    h: EQUAL_H,
    opacityMul: 1.0,
    inlayEmissive: 0.30,
    glassEmissive: 0.022,
  };
}

function computeTargetPoses(
  currentPanels: readonly PortalPose[],
  activeId: PortalScenarioId | null
): PortalPose[] {
  if (activeId === null) {
    return [0, 1, 2].map((idx) => getEqualPose(idx));
  }

  const activeIdx = PORTAL_SCENARIOS.findIndex((s) => s.id === activeId);
  const inactiveIndices = [0, 1, 2].filter((idx) => idx !== activeIdx);
  // Keep side portals on their current side relative to each other so they never cross
  inactiveIndices.sort((a, b) => {
    const dx = currentPanels[a].x - currentPanels[b].x;
    return Math.abs(dx) > 0.01 ? dx : a - b;
  });

  const leftIdx = inactiveIndices[0];
  const rightIdx = inactiveIndices[1];

  const targets: PortalPose[] = [getEqualPose(0), getEqualPose(1), getEqualPose(2)];

  targets[activeIdx] = {
    x: 0,
    y: ACTIVE_Y,
    z: ACTIVE_Z,
    w: ACTIVE_W,
    h: ACTIVE_H,
    opacityMul: 1.0,
    inlayEmissive: 0.62,
    glassEmissive: 0.048,
  };

  targets[leftIdx] = {
    x: -SIDE_X_MAG,
    y: SIDE_Y,
    z: SIDE_Z,
    w: SIDE_W,
    h: SIDE_H,
    opacityMul: 0.72,
    inlayEmissive: 0.16,
    glassEmissive: 0.012,
  };

  targets[rightIdx] = {
    x: SIDE_X_MAG,
    y: SIDE_Y,
    z: SIDE_Z,
    w: SIDE_W,
    h: SIDE_H,
    opacityMul: 0.72,
    inlayEmissive: 0.16,
    glassEmissive: 0.012,
  };

  return targets;
}

/**
 * Full-screen 3D Human Futures Archive environment:
 * - Minimalist curved rotunda and outer framing pilasters positioned clear of all portals
 *   (no pillars cut through side panels in either equal or preview mode) + honed-basalt floor.
 * - Stage 4 (`archive_folder`): Brushed-titanium & smoked-glass folder (`Three futures, 2035`),
 *   global non-dimming hover lift.
 * - Stage 5 (`opening_folder` / `closing_folder`): Reversible folder -> files -> equal panels morph.
 * - Stage 6 (`three_realities`): Equal neutral 3-portal load -> smooth 400ms hover/focus/tap-to-preview
 *   expansion to visual center (~50% width), subtle floor ring beneath active portal, and shrunk
 *   40%-opacity side portals.
 */
export function ArchiveFolder3D({
  phase,
  externalFolderHovered,
  activePortalId,
  desktopPortalElsRef,
  onFolderClick,
  onOpeningComplete,
  onClosingComplete,
  onActivePortalChange,
}: ArchiveFolder3DProps) {
  const isVisible =
    phase === "archive_folder" ||
    phase === "opening_folder" ||
    phase === "three_realities" ||
    phase === "closing_folder";

  const folderRootRef = useRef<THREE.Group>(null);
  const folderHousingRef = useRef<THREE.Group>(null);
  const rearShellRef = useRef<THREE.Group>(null);
  const frontCoverPivotRef = useRef<THREE.Group>(null);
  const innerLightRef = useRef<THREE.PointLight>(null);
  const blueRimMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const seamMatRef = useRef<THREE.MeshStandardMaterial>(null);

  const fileRefs = useRef<Array<THREE.Group | null>>([null, null, null]);
  const fileBodyMatRefs = useRef<Array<THREE.MeshPhysicalMaterial | null>>([null, null, null]);
  const fileTabMatRefs = useRef<Array<THREE.MeshStandardMaterial | null>>([null, null, null]);

  const panelGroupRefs = useRef<Array<THREE.Group | null>>([null, null, null]);
  const panelGlassMeshRefs = useRef<Array<THREE.Mesh | null>>([null, null, null]);
  const panelGlassMatRefs = useRef<Array<THREE.MeshPhysicalMaterial | null>>([null, null, null]);
  const panelTopRimRefs = useRef<Array<THREE.Mesh | null>>([null, null, null]);
  const panelBottomRimRefs = useRef<Array<THREE.Mesh | null>>([null, null, null]);
  const panelLeftRimRefs = useRef<Array<THREE.Mesh | null>>([null, null, null]);
  const panelRightRimRefs = useRef<Array<THREE.Mesh | null>>([null, null, null]);
  const panelInlayMatRefs = useRef<Array<THREE.MeshStandardMaterial | null>>([null, null, null]);
  const panelMullionMatRefs = useRef<Array<THREE.MeshStandardMaterial | null>>([null, null, null]);
  const panelTopCapRefs = useRef<Array<THREE.Mesh | null>>([null, null, null]);
  const panelBottomCapRefs = useRef<Array<THREE.Mesh | null>>([null, null, null]);
  const panelCapMatRefs = useRef<Array<THREE.MeshStandardMaterial | null>>([null, null, null]);

  const [hovered3DFolder, setHovered3DFolder] = useState(false);
  const folderHoverSmoothRef = useRef(0);
  const masterTlRef = useRef<gsap.core.Timeline | null>(null);
  const portalMasterTlRef = useRef<gsap.core.Timeline | null>(null);

  const animStateRef = useRef({
    flapRot: 0,
    rearTilt: 0,
    innerLight: 0.72,
    housingDrop: 0,
    housingOpacity: 1,
    camZoom: 0,
    files: [
      { x: 0, y: 0.02, z: 0.026, sx: 1, sy: 1, fileAlpha: 0.86, panelMorph: 0 },
      { x: 0, y: 0.02, z: 0.0, sx: 1, sy: 1, fileAlpha: 0.86, panelMorph: 0 },
      { x: 0, y: 0.02, z: -0.026, sx: 1, sy: 1, fileAlpha: 0.86, panelMorph: 0 },
    ],
  });

  // Coordinated GSAP timeline pose state for all 3 front-facing monolith portals
  const portalPreviewRef = useRef({
    panels: [0, 1, 2].map((i) => getEqualPose(i)),
  });

  const onOpeningCompleteRef = useRef(onOpeningComplete);
  const onClosingCompleteRef = useRef(onClosingComplete);
  useEffect(() => {
    onOpeningCompleteRef.current = onOpeningComplete;
    onClosingCompleteRef.current = onClosingComplete;
  }, [onOpeningComplete, onClosingComplete]);

  const folderActive = (hovered3DFolder || externalFolderHovered) && phase === "archive_folder";

  // Sync cursor cleanly for the Stage 4 folder
  useEffect(() => {
    const pointerOnFolder = hovered3DFolder && phase === "archive_folder";
    document.body.style.cursor = pointerOnFolder ? "pointer" : "auto";
    return () => {
      document.body.style.cursor = "auto";
    };
  }, [hovered3DFolder, phase]);

  // Procedural material textures
  const surfaceMaps = useMemo(() => {
    const stoneFloor = createArchitecturalStoneMaps("#141922", 11, 512, 9);
    const vaultWall = createArchitecturalStoneMaps("#181e28", 12, 512, 7);
    const metal = createBrushedMetalMaps(512);
    const smokedGlass = createSmokedGlassMaps(512);
    const folderLabelTex = createFolderEngravingTexture("Three futures, 2035");
    return { stoneFloor, vaultWall, metal, smokedGlass, folderLabelTex };
  }, []);

  // Architectural folder, file, and scalable portal materials:
  // optical top inlay + brushed titanium mullions + heavy machined top/bottom rails
  const panelSharedMats = useMemo(
    () =>
      PORTAL_SCENARIOS.map((scenario) => ({
        inlay: new THREE.MeshStandardMaterial({
          color: scenario.accentHex,
          emissive: scenario.accentHex,
          emissiveIntensity: 0.30,
          roughness: 0.25,
          metalness: 0.35,
          transparent: true,
          opacity: 0,
        }),
        mullion: new THREE.MeshStandardMaterial({
          roughnessMap: surfaceMaps.metal.roughnessMap,
          bumpMap: surfaceMaps.metal.bumpMap,
          bumpScale: 0.0008,
          color: "#525e70",
          roughness: 0.32,
          metalness: 0.84,
          transparent: true,
          opacity: 0,
        }),
        cap: new THREE.MeshStandardMaterial({
          roughnessMap: surfaceMaps.metal.roughnessMap,
          bumpMap: surfaceMaps.metal.bumpMap,
          bumpScale: 0.001,
          color: "#677588",
          roughness: 0.26,
          metalness: 0.88,
          transparent: true,
          opacity: 0,
        }),
      })),
    [surfaceMaps.metal.roughnessMap, surfaceMaps.metal.bumpMap]
  );

  useEffect(() => {
    panelSharedMats.forEach((m, idx) => {
      panelInlayMatRefs.current[idx] = m.inlay;
      panelMullionMatRefs.current[idx] = m.mullion;
      panelCapMatRefs.current[idx] = m.cap;
    });
    return () => {
      panelSharedMats.forEach((m) => {
        m.inlay.dispose();
        m.mullion.dispose();
        m.cap.dispose();
      });
    };
  }, [panelSharedMats]);

  const geos = useMemo(() => {
    const buildChamferedFolderShape = (w: number, h: number, withTab: boolean): THREE.Shape => {
      const s = new THREE.Shape();
      const hw = w * 0.5;
      const hh = h * 0.5;
      const c = 0.048;

      s.moveTo(-hw + c, -hh);
      s.lineTo(hw - c, -hh);
      s.lineTo(hw, -hh + c);

      if (withTab) {
        const tabH = 0.118;
        const tabEndX = -hw + w * 0.36;
        s.lineTo(hw, hh - c);
        s.lineTo(hw - c, hh);
        s.lineTo(tabEndX + 0.06, hh);
        s.lineTo(tabEndX, hh + tabH);
        s.lineTo(-hw + c, hh + tabH);
        s.lineTo(-hw, hh + tabH - c);
      } else {
        s.lineTo(hw, hh - c);
        s.lineTo(hw - c, hh);
        s.lineTo(-hw + c, hh);
        s.lineTo(-hw, hh - c);
      }
      s.lineTo(-hw, -hh + c);
      s.closePath();
      return s;
    };

    const rear = new THREE.ExtrudeGeometry(buildChamferedFolderShape(1.56, 1.02, true), {
      depth: 0.052,
      bevelEnabled: true,
      bevelThickness: 0.011,
      bevelSize: 0.010,
      bevelSegments: 4,
    });
    rear.computeVertexNormals();

    const rimOuterShape = buildChamferedFolderShape(1.596, 1.056, true);
    const rimInnerHole = buildChamferedFolderShape(1.568, 1.028, true);
    rimOuterShape.holes.push(rimInnerHole);
    const rimGlow = new THREE.ExtrudeGeometry(rimOuterShape, {
      depth: 0.022,
      bevelEnabled: false,
    });
    rimGlow.computeVertexNormals();

    const front = new THREE.ExtrudeGeometry(buildChamferedFolderShape(1.54, 0.96, false), {
      depth: 0.028,
      bevelEnabled: true,
      bevelThickness: 0.006,
      bevelSize: 0.006,
      bevelSegments: 4,
    });
    front.translate(0, 0.48, 0);
    front.computeVertexNormals();

    const topClamp = new THREE.BoxGeometry(1.45, 0.026, 0.044);
    const bottomClamp = new THREE.BoxGeometry(1.48, 0.032, 0.046);
    const sideTrim = new THREE.BoxGeometry(0.014, 0.87, 0.038);

    const fileBody = new THREE.BoxGeometry(1.32, 0.78, 0.015);
    const fileTab = new THREE.BoxGeometry(0.24, 0.095, 0.014);

    // Unit scalable smoked-glass slab, upper optical light inlay strip & titanium frame mullions
    const unitGlass = new THREE.BoxGeometry(1, 1, 0.024);
    const unitTopInlay = new THREE.BoxGeometry(1, 0.008, 0.029);
    const unitBottomEdge = new THREE.BoxGeometry(1, 0.010, 0.028);
    const unitVertMullion = new THREE.BoxGeometry(0.012, 1, 0.028);
    const unitCapRail = new THREE.BoxGeometry(1, 0.020, 0.036);

    // Subdued floor architectural lines
    const gridPoints: number[] = [];
    const extent = 10;
    for (let i = -extent; i <= extent; i += 1) {
      gridPoints.push(-extent, 0, i, extent, 0, i);
      gridPoints.push(i, 0, -extent, i, 0, extent);
    }
    const gridGeo = new THREE.BufferGeometry();
    gridGeo.setAttribute("position", new THREE.Float32BufferAttribute(gridPoints, 3));

    return {
      rearBodyGeo: rear,
      rimGlowGeo: rimGlow,
      frontLeafGeo: front,
      topClampGeo: topClamp,
      bottomClampGeo: bottomClamp,
      sideTrimGeo: sideTrim,
      fileBodyGeo: fileBody,
      fileTabGeo: fileTab,
      unitGlass,
      unitTopInlay,
      unitBottomEdge,
      unitVertMullion,
      unitCapRail,
      subduedGridGeo: gridGeo,
    };
  }, []);

  // Unified reversible GSAP timeline: Folder -> Files -> Equal Floating Portals
  useEffect(() => {
    const s = animStateRef.current;

    const tl = gsap.timeline({
      paused: true,
      onComplete: () => {
        onOpeningCompleteRef.current();
      },
      onReverseComplete: () => {
        onClosingCompleteRef.current();
      },
    });

    // Stage A — Folder opening (0.00s -> 0.50s)
    tl.to(
      s,
      {
        flapRot: 1.18,
        rearTilt: -0.09,
        innerLight: 2.8,
        duration: 0.50,
        ease: "power2.inOut",
      },
      0
    );

    // Stage B — Files rise & fan left, center, right with slight stagger (0.50s -> 1.20s)
    const staggerOffsets = [0, 0.055, 0.11];
    s.files.forEach((f, idx) => {
      const start = 0.50 + staggerOffsets[idx];
      tl.to(
        f,
        {
          x: EQUAL_X_POSITIONS[idx],
          y: 0.30,
          z: EQUAL_Z,
          sx: 0.88,
          duration: 0.58,
          ease: "power2.out",
        },
        start
      );
    });

    // Tuck open folder housing downward out of view once files clear it
    tl.to(
      s,
      {
        housingDrop: -1.18,
        housingOpacity: 0,
        innerLight: 0.9,
        duration: 0.45,
        ease: "power2.in",
      },
      0.84
    );

    // Stage C — Files smoothly transform into 3 equal floating smoked-glass portals
    s.files.forEach((f, idx) => {
      const start = 1.18 + idx * 0.04;
      tl.to(
        f,
        {
          y: EQUAL_Y,
          sy: 1.85,
          fileAlpha: 0,
          duration: 0.48,
          ease: "power2.inOut",
        },
        start
      ).to(
        f,
        {
          panelMorph: 1,
          duration: 0.65,
          ease: "power3.out",
        },
        start + 0.06
      );
    });

    // Smooth camera pullback to frame all 3 portals beneath the top title
    tl.to(
      s,
      {
        camZoom: 1,
        duration: 1.40,
        ease: "power2.inOut",
      },
      0.55
    );

    masterTlRef.current = tl;
    return () => {
      tl.kill();
      masterTlRef.current = null;
    };
  }, []);

  // Forward / reverse / reduced-motion handling
  useEffect(() => {
    const tl = masterTlRef.current;
    if (!tl) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (phase === "archive_folder") {
      tl.pause(0);
      return;
    }

    if (phase === "three_realities" || phase === "reality_view") {
      tl.pause(tl.duration());
      return;
    }

    if (phase === "opening_folder") {
      if (prefersReducedMotion) {
        const timer = window.setTimeout(() => {
          tl.progress(1).pause();
          onOpeningCompleteRef.current();
        }, 120);
        return () => window.clearTimeout(timer);
      }
      tl.timeScale(1).play(0);
      return;
    }

    if (phase === "closing_folder") {
      if (prefersReducedMotion) {
        const timer = window.setTimeout(() => {
          tl.progress(0).pause();
          onClosingCompleteRef.current();
        }, 120);
        return () => window.clearTimeout(timer);
      }
      tl.timeScale(1.12).reverse(tl.duration());
    }
  }, [phase]);

  // Coordinated 540ms expand-in-place -> center slide GSAP timeline across all 3 portals
  useEffect(() => {
    const preview = portalPreviewRef.current;
    const effectiveActive = phase === "three_realities" ? activePortalId : null;

    if (portalMasterTlRef.current) {
      portalMasterTlRef.current.kill();
      portalMasterTlRef.current = null;
    }

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const targets = computeTargetPoses(preview.panels, effectiveActive);
    const activeIdx =
      effectiveActive !== null
        ? PORTAL_SCENARIOS.findIndex((s) => s.id === effectiveActive)
        : -1;

    if (phase !== "three_realities" || prefersReducedMotion) {
      targets.forEach((t, idx) => {
        Object.assign(preview.panels[idx], t);
      });
      return;
    }

    const tl = gsap.timeline();
    portalMasterTlRef.current = tl;

    if (activeIdx < 0) {
      // Returning cleanly to equal 3-portal arrangement
      targets.forEach((t, idx) => {
        tl.to(
          preview.panels[idx],
          {
            ...t,
            duration: 0.48,
            ease: "power2.inOut",
          },
          0
        );
      });
    } else {
      const selectedPose = preview.panels[activeIdx];
      const selectedTarget = targets[activeIdx];

      // 1. Selected portal expands in place around its current center (0.00s -> 0.24s)
      tl.to(
        selectedPose,
        {
          w: selectedTarget.w,
          h: selectedTarget.h,
          z: selectedTarget.z,
          opacityMul: selectedTarget.opacityMul,
          inlayEmissive: selectedTarget.inlayEmissive,
          glassEmissive: selectedTarget.glassEmissive,
          duration: 0.24,
          ease: "power2.out",
        },
        0
      );

      // 2. Selected portal then transitions smoothly to horizontal center (0.18s -> 0.54s)
      tl.to(
        selectedPose,
        {
          x: selectedTarget.x,
          y: selectedTarget.y,
          duration: 0.36,
          ease: "power2.inOut",
        },
        0.18
      );

      // 3. Simultaneously shrink & slide the other two portals into their side bays (0.00s -> 0.46s)
      targets.forEach((t, idx) => {
        if (idx === activeIdx) return;
        tl.to(
          preview.panels[idx],
          {
            ...t,
            duration: 0.46,
            ease: "power2.inOut",
          },
          0
        );
      });
    }

    return () => {
      if (portalMasterTlRef.current === tl) {
        portalMasterTlRef.current.kill();
        portalMasterTlRef.current = null;
      }
    };
  }, [phase, activePortalId]);

  // Continuous render loop: geometry dimensions, materials, floor ring, and 3D->screen rect projection
  useFrame((state, delta) => {
    if (!isVisible) return;

    const dt = Math.min(delta, 0.05);
    const s = animStateRef.current;
    const preview = portalPreviewRef.current;
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const folderTarget = folderActive ? 1 : 0;
    folderHoverSmoothRef.current = THREE.MathUtils.lerp(
      folderHoverSmoothRef.current,
      folderTarget,
      1 - Math.exp(-16 * dt)
    );
    const fh = folderHoverSmoothRef.current;

    const cam = state.camera;
    const { width, height } = state.size;
    if (cam instanceof THREE.PerspectiveCamera && width > 0 && height > 0) {
      const aspect = width / height;
      const desiredFov = aspect >= 1.15 ? 44 : 52;
      if (Math.abs(cam.fov - desiredFov) > 0.1 || Math.abs(cam.aspect - aspect) > 0.002) {
        cam.aspect = aspect;
        cam.fov = desiredFov;
        cam.updateProjectionMatrix();
      }

      const zFolder = aspect >= 1.2 ? 3.45 : THREE.MathUtils.clamp(3.75 / aspect, 3.6, 5.4);
      const zPanels =
        aspect >= 1.48
          ? 4.45
          : aspect >= 1.15
            ? THREE.MathUtils.clamp(4.45 * (1.48 / aspect), 4.45, 5.75)
            : THREE.MathUtils.clamp(5.3 / aspect, 4.5, 6.4);

      const camZ = THREE.MathUtils.lerp(zFolder, zPanels, s.camZoom);
      const camY = THREE.MathUtils.lerp(0.14, 0.22, s.camZoom);
      const lookY = THREE.MathUtils.lerp(0.02, 0.02, s.camZoom);

      cam.position.set(0, camY, camZ);
      cam.lookAt(0, lookY, -0.6);
      cam.updateMatrixWorld();
    }

    const floatY =
      phase === "archive_folder" && !prefersReducedMotion
        ? Math.sin(state.clock.elapsedTime * 1.1) * 0.012
        : 0;

    if (folderHousingRef.current) {
      folderHousingRef.current.visible = s.housingOpacity > 0.02;
      folderHousingRef.current.position.y =
        0.04 + floatY + (phase === "archive_folder" ? fh * 0.036 : 0) + s.housingDrop;
      const housingScale = THREE.MathUtils.lerp(0.68, 1.0, s.housingOpacity);
      folderHousingRef.current.scale.setScalar(housingScale);
    }

    if (frontCoverPivotRef.current) {
      frontCoverPivotRef.current.rotation.x =
        s.flapRot + (phase === "archive_folder" ? fh * 0.08 : 0);
    }
    if (rearShellRef.current) {
      rearShellRef.current.rotation.x = s.rearTilt;
    }
    if (innerLightRef.current) {
      innerLightRef.current.intensity =
        s.innerLight + (phase === "archive_folder" ? fh * 0.65 : 0);
    }
    if (blueRimMatRef.current) {
      blueRimMatRef.current.emissiveIntensity =
        (0.20 + (phase === "archive_folder" ? fh * 0.14 : 0)) * s.housingOpacity;
      blueRimMatRef.current.opacity = 0.64 * s.housingOpacity;
    }
    if (seamMatRef.current) {
      seamMatRef.current.emissiveIntensity =
        (0.22 + (phase === "archive_folder" ? fh * 0.14 : 0)) * s.housingOpacity;
    }

    PORTAL_SCENARIOS.forEach((scenario, idx) => {
      const fState = s.files[idx];
      const pPose = preview.panels[idx];
      const fileGroup = fileRefs.current[idx];
      const fileMat = fileBodyMatRefs.current[idx];
      const tabMat = fileTabMatRefs.current[idx];
      const panelGroup = panelGroupRefs.current[idx];

      // Folder files emergence phase
      const tabLift = phase === "archive_folder" ? fh * 0.046 : 0;
      if (fileGroup) {
        fileGroup.visible = fState.fileAlpha > 0.015;
        fileGroup.position.set(
          fState.x,
          fState.y + floatY + (phase === "archive_folder" ? fh * 0.036 : 0) + tabLift,
          fState.z
        );
        fileGroup.rotation.set(0, 0, 0);
        fileGroup.scale.set(fState.sx, fState.sy, 1);
      }
      if (fileMat) {
        fileMat.opacity = fState.fileAlpha * 0.84;
      }
      if (tabMat) {
        tabMat.opacity = Math.min(1, fState.fileAlpha * 1.15);
        tabMat.emissiveIntensity = 0.10 + (phase === "archive_folder" ? fh * 0.14 : 0);
      }

      // Morph blend between rising equal panel and live coordinated pose (strictly front-facing, zero rotation)
      const panelFloat =
        phase === "three_realities" && !prefersReducedMotion
          ? Math.sin(state.clock.elapsedTime * 0.85 + idx * 1.3) * 0.008
          : 0;

      const curW = pPose.w * THREE.MathUtils.lerp(0.92, 1.0, fState.panelMorph);
      const curH = pPose.h * THREE.MathUtils.lerp(0.52, 1.0, fState.panelMorph);
      const curX = pPose.x;
      const curY = pPose.y + panelFloat;
      const curZ = pPose.z;

      const isThisActive = phase === "three_realities" && activePortalId === scenario.id;
      const renderPriority = isThisActive ? 10 : activePortalId ? 1 : 2;

      if (panelGroup) {
        panelGroup.visible = fState.panelMorph > 0.01;
        panelGroup.position.set(curX, curY, curZ);
        panelGroup.rotation.set(0, 0, 0);
        panelGroup.renderOrder = renderPriority;
      }

      const glassMesh = panelGlassMeshRefs.current[idx];
      if (glassMesh) {
        glassMesh.scale.set(curW, curH, 1);
        glassMesh.renderOrder = renderPriority;
      }

      const topRim = panelTopRimRefs.current[idx];
      const bottomRim = panelBottomRimRefs.current[idx];
      const leftRim = panelLeftRimRefs.current[idx];
      const rightRim = panelRightRimRefs.current[idx];
      if (topRim && bottomRim && leftRim && rightRim) {
        // Upper optical edge inlay bar sitting cleanly inside the top titanium rail
        topRim.scale.set(Math.max(0.2, curW - 0.04), 1, 1);
        topRim.position.set(0, curH * 0.5 + 0.002, 0.004);
        // Brushed titanium side mullions & bottom frame edge
        bottomRim.scale.set(curW + 0.024, 1, 1);
        bottomRim.position.set(0, -(curH * 0.5 + 0.005), 0);
        leftRim.scale.set(1, curH, 1);
        leftRim.position.set(-(curW * 0.5 + 0.006), 0, 0);
        rightRim.scale.set(1, curH, 1);
        rightRim.position.set(curW * 0.5 + 0.006, 0, 0);
        topRim.renderOrder = renderPriority + 2;
        bottomRim.renderOrder = renderPriority + 1;
        leftRim.renderOrder = renderPriority + 1;
        rightRim.renderOrder = renderPriority + 1;
      }

      const topCap = panelTopCapRefs.current[idx];
      const bottomCap = panelBottomCapRefs.current[idx];
      if (topCap && bottomCap) {
        topCap.scale.set(curW + 0.028, 1, 1);
        topCap.position.set(0, curH * 0.5 + 0.014, 0);
        bottomCap.scale.set(curW + 0.028, 1, 1);
        bottomCap.position.set(0, -(curH * 0.5 + 0.014), 0);
        topCap.renderOrder = renderPriority + 1;
        bottomCap.renderOrder = renderPriority + 1;
      }

      const glassMat = panelGlassMatRefs.current[idx];
      if (glassMat) {
        glassMat.opacity = fState.panelMorph * (0.86 * THREE.MathUtils.lerp(0.82, 1.0, pPose.opacityMul));
        glassMat.emissiveIntensity = pPose.glassEmissive * fState.panelMorph;
      }

      const inlayMat = panelInlayMatRefs.current[idx];
      if (inlayMat) {
        inlayMat.opacity = fState.panelMorph * Math.max(0.75, pPose.opacityMul);
        inlayMat.emissiveIntensity = pPose.inlayEmissive * fState.panelMorph;
      }

      const mullionMat = panelMullionMatRefs.current[idx];
      if (mullionMat) {
        mullionMat.opacity = fState.panelMorph * Math.max(0.78, pPose.opacityMul);
      }

      const capMat = panelCapMatRefs.current[idx];
      if (capMat) {
        capMat.opacity = fState.panelMorph * Math.max(0.82, pPose.opacityMul);
      }

      // Same-frame projection & DOM synchronization directly with 3D portal transforms
      const domEl = desktopPortalElsRef.current?.[idx];
      if (phase === "three_realities" && domEl) {
        const hw = curW * 0.5;
        const hh = curH * 0.5;

        let minX = 1;
        let maxX = 0;
        let minY = 1;
        let maxY = 0;

        const corners: Array<[number, number]> = [
          [-hw, -hh],
          [hw, -hh],
          [-hw, hh],
          [hw, hh],
        ];
        for (let c = 0; c < 4; c++) {
          _projCorner.set(curX + corners[c][0], curY + corners[c][1], curZ).project(cam);
          const sx = (_projCorner.x + 1) * 0.5;
          const sy = (1 - _projCorner.y) * 0.5;
          if (sx < minX) minX = sx;
          if (sx > maxX) maxX = sx;
          if (sy < minY) minY = sy;
          if (sy > maxY) maxY = sy;
        }

        const leftPct = ((minX + maxX) * 0.5) * 100;
        const topPct = ((minY + maxY) * 0.5) * 100;
        const widthPct = Math.max(8, (maxX - minX) * 100);
        const heightPct = Math.max(12, (maxY - minY) * 100);

        domEl.style.left = `${leftPct.toFixed(3)}%`;
        domEl.style.top = `${topPct.toFixed(3)}%`;
        domEl.style.width = `${widthPct.toFixed(3)}%`;
        domEl.style.height = `${heightPct.toFixed(3)}%`;
        domEl.style.opacity = (fState.panelMorph * pPose.opacityMul).toFixed(3);
      }
    });
  });

  if (!isVisible) return null;

  return (
    <group name="archive-vault-scene">
      {/* Atmospheric depth isolating distant architectural forms */}
      <fog attach="fog" args={["#0b0d11", 6.5, 19.5]} />

      {/* Architectural gallery lighting */}
      <hemisphereLight args={["#c3cfdc", "#141922", 0.78]} />

      <spotLight
        position={[0.42, 3.85, 1.55]}
        angle={0.64}
        penumbra={0.94}
        intensity={18.5}
        distance={12}
        decay={1.45}
        color="#e8eff6"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
      />

      {/* Soft cool top-front grazing fill illuminating brushed titanium folder bevels and spine hardware */}
      <spotLight
        position={[-0.85, 2.35, 2.55]}
        angle={0.56}
        penumbra={0.96}
        intensity={5.2}
        distance={7.5}
        decay={1.55}
        color="#dce6f1"
      />

      <directionalLight position={[-2.9, 2.6, -1.7]} intensity={1.75} color="#d6e3f0" />
      <directionalLight position={[2.4, 1.85, 3.8]} intensity={2.15} color="#cedbe8" />

      <pointLight position={[-2.6, 1.2, -5.6]} intensity={2.2} distance={8.5} decay={1.6} color="#9bb0c6" />
      <pointLight position={[2.6, 1.2, -5.6]} intensity={2.2} distance={8.5} decay={1.6} color="#9bb0c6" />
      <pointLight position={[0, 2.4, -7.2]} intensity={1.9} distance={9.5} decay={1.6} color="#8ea4ba" />

      {/* Distant curved rotunda & wide framing colonnade pilasters placed cleanly outside all portals */}
      <group name="archive-vault-architecture">
        <mesh position={[0, 2.2, -2.2]} receiveShadow>
          <cylinderGeometry
            args={[9.8, 9.8, 8.8, 64, 1, true, Math.PI * 0.62, Math.PI * 0.76]}
          />
          <meshStandardMaterial
            map={surfaceMaps.vaultWall.map}
            roughnessMap={surfaceMaps.vaultWall.roughnessMap}
            bumpMap={surfaceMaps.vaultWall.bumpMap}
            bumpScale={0.005}
            color="#d8e0ea"
            roughness={0.86}
            metalness={0.08}
            side={THREE.BackSide}
          />
        </mesh>

        {/* Outer gallery framing pilasters kept outside portal rays so no pillar cuts through panels */}
        {[-5.95, 5.95].map((x, idx) => (
          <group key={idx} position={[x, 1.95, -5.0]} rotation={[0, x > 0 ? -0.22 : 0.22, 0]}>
            <mesh receiveShadow>
              <boxGeometry args={[0.92, 7.8, 1.15]} />
              <meshStandardMaterial
                map={surfaceMaps.vaultWall.map}
                roughnessMap={surfaceMaps.vaultWall.roughnessMap}
                color="#c8d2de"
                roughness={0.84}
                metalness={0.10}
              />
            </mesh>
            <mesh position={[x > 0 ? -0.47 : 0.47, 0, -0.42]}>
              <planeGeometry args={[0.026, 6.2]} />
              <meshStandardMaterial
                color="#8fa4ba"
                emissive="#7e95ad"
                emissiveIntensity={0.30}
              />
            </mesh>
          </group>
        ))}

        {[-8.05, 8.05].map((x, idx) => (
          <mesh key={idx} position={[x, 2.0, -5.9]} rotation={[0, x > 0 ? -0.42 : 0.42, 0]} receiveShadow>
            <boxGeometry args={[1.05, 8.0, 1.2]} />
            <meshStandardMaterial
              map={surfaceMaps.vaultWall.map}
              roughnessMap={surfaceMaps.vaultWall.roughnessMap}
              color="#bfc9d6"
              roughness={0.88}
              metalness={0.08}
            />
          </mesh>
        ))}

        {/* High architectural soffit lintel spanning clear above portal headroom */}
        <mesh position={[0, 3.25, -5.05]} receiveShadow>
          <boxGeometry args={[12.8, 0.78, 1.18]} />
          <meshStandardMaterial
            map={surfaceMaps.vaultWall.map}
            roughnessMap={surfaceMaps.vaultWall.roughnessMap}
            color="#c6d0dc"
            roughness={0.84}
            metalness={0.12}
          />
        </mesh>
      </group>

      {/* Clean honed basalt architectural floor */}
      <group name="archive-floor" position={[0, FLOOR_Y, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <circleGeometry args={[22, 96]} />
          <meshStandardMaterial
            map={surfaceMaps.stoneFloor.map}
            roughnessMap={surfaceMaps.stoneFloor.roughnessMap}
            bumpMap={surfaceMaps.stoneFloor.bumpMap}
            bumpScale={0.004}
            color="#d8e0ea"
            roughness={0.72}
            metalness={0.14}
            envMapIntensity={0.42}
          />
        </mesh>

        <lineSegments geometry={geos.subduedGridGeo} position={[0, 0.002, -1.5]}>
          <lineBasicMaterial color="#232d3b" transparent opacity={0.22} />
        </lineSegments>
      </group>

      {/* Root folder + continuous reversible 3-file-to-floating-panel system */}
      <group ref={folderRootRef}>
        {/* Folder Housing */}
        <group
          ref={folderHousingRef}
          position={[0, 0.04, 0]}
          onPointerOver={(e) => {
            if (phase !== "archive_folder") return;
            e.stopPropagation();
            setHovered3DFolder(true);
          }}
          onPointerOut={() => setHovered3DFolder(false)}
          onClick={(e) => {
            if (phase !== "archive_folder") return;
            e.stopPropagation();
            onFolderClick();
          }}
        >
          <group ref={rearShellRef}>
            <mesh geometry={geos.rearBodyGeo} position={[0, 0, -0.064]} castShadow receiveShadow>
              <meshStandardMaterial
                roughnessMap={surfaceMaps.metal.roughnessMap}
                bumpMap={surfaceMaps.metal.bumpMap}
                bumpScale={0.0014}
                color="#3b4554"
                roughness={0.34}
                metalness={0.82}
                envMapIntensity={1.15}
              />
            </mesh>
            <mesh geometry={geos.rimGlowGeo} position={[0, 0, -0.050]}>
              <meshStandardMaterial
                ref={blueRimMatRef}
                color="#9db1c7"
                emissive="#788ea6"
                emissiveIntensity={0.20}
                transparent
                opacity={0.64}
              />
            </mesh>
            <mesh position={[0, 0.495, -0.014]}>
              <boxGeometry args={[1.38, 0.005, 0.008]} />
              <meshStandardMaterial
                ref={seamMatRef}
                color="#9cb0c5"
                emissive="#748ba3"
                emissiveIntensity={0.22}
              />
            </mesh>
            <mesh position={[0, -0.495, 0.008]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.020, 0.020, 1.48, 20]} />
              <meshStandardMaterial
                roughnessMap={surfaceMaps.metal.roughnessMap}
                color="#5d6b7e"
                roughness={0.30}
                metalness={0.86}
              />
            </mesh>
            {[-0.46, 0, 0.46].map((hx, idx) => (
              <mesh key={idx} position={[hx, -0.495, 0.008]} rotation={[0, 0, Math.PI / 2]} castShadow>
                <cylinderGeometry args={[0.028, 0.028, 0.16, 20]} />
                <meshStandardMaterial
                  roughnessMap={surfaceMaps.metal.roughnessMap}
                  color="#7c8ca3"
                  roughness={0.26}
                  metalness={0.88}
                />
              </mesh>
            ))}
          </group>

          <pointLight
            ref={innerLightRef}
            position={[0, 0.24, -0.01]}
            intensity={0.72}
            distance={4.5}
            decay={1.5}
            color="#d2e2f2"
          />

          <group ref={frontCoverPivotRef} position={[0, -0.48, 0.058]}>
            <mesh geometry={geos.frontLeafGeo} castShadow receiveShadow>
              <meshPhysicalMaterial
                roughnessMap={surfaceMaps.smokedGlass.roughnessMap}
                bumpMap={surfaceMaps.smokedGlass.bumpMap}
                bumpScale={0.0008}
                color="#2a3545"
                roughness={0.20}
                metalness={0.18}
                transmission={0.38}
                thickness={0.22}
                ior={1.52}
                clearcoat={0.45}
                clearcoatRoughness={0.22}
                transparent
                opacity={0.74}
                envMapIntensity={1.18}
              />
            </mesh>
            <mesh geometry={geos.bottomClampGeo} position={[0, 0.016, 0.012]} castShadow>
              <meshStandardMaterial
                roughnessMap={surfaceMaps.metal.roughnessMap}
                color="#7c8ca3"
                roughness={0.26}
                metalness={0.88}
              />
            </mesh>
            <mesh geometry={geos.topClampGeo} position={[0, 0.946, 0.012]} castShadow>
              <meshStandardMaterial
                roughnessMap={surfaceMaps.metal.roughnessMap}
                color="#728298"
                roughness={0.28}
                metalness={0.86}
              />
            </mesh>
            {/* Machined twin locking clasp blocks on upper titanium rail */}
            {[-0.24, 0.24].map((cx, idx) => (
              <mesh key={idx} position={[cx, 0.948, 0.022]} castShadow>
                <boxGeometry args={[0.095, 0.036, 0.032]} />
                <meshStandardMaterial
                  roughnessMap={surfaceMaps.metal.roughnessMap}
                  color="#8898af"
                  roughness={0.24}
                  metalness={0.90}
                />
              </mesh>
            ))}
            {[-0.768, 0.768].map((sx, idx) => (
              <mesh key={idx} geometry={geos.sideTrimGeo} position={[sx, 0.48, 0.012]}>
                <meshStandardMaterial
                  roughnessMap={surfaceMaps.metal.roughnessMap}
                  color="#69788e"
                  roughness={0.28}
                  metalness={0.86}
                />
              </mesh>
            ))}
            <mesh position={[-0.39, 0.76, 0.032]}>
              <planeGeometry args={[0.48, 0.09]} />
              <meshBasicMaterial map={surfaceMaps.folderLabelTex} transparent />
            </mesh>
          </group>
        </group>

        {/* Three Emergent Files with muted anodized mineral-glass tabs */}
        {PORTAL_SCENARIOS.map((scenario, idx) => {
          const tabX = -0.14 + idx * 0.30;
          return (
            <group
              key={`file-${scenario.id}`}
              ref={(el) => {
                fileRefs.current[idx] = el;
              }}
              position={[0, 0.02, (1 - idx) * 0.026]}
              onPointerOver={(e) => {
                if (phase !== "archive_folder") return;
                e.stopPropagation();
                setHovered3DFolder(true);
              }}
              onPointerOut={() => setHovered3DFolder(false)}
              onClick={(e) => {
                if (phase !== "archive_folder") return;
                e.stopPropagation();
                onFolderClick();
              }}
            >
              <mesh geometry={geos.fileBodyGeo}>
                <meshPhysicalMaterial
                  ref={(el) => {
                    fileBodyMatRefs.current[idx] = el;
                  }}
                  color="#263140"
                  emissive={scenario.accentHex}
                  emissiveIntensity={0.05}
                  roughness={0.28}
                  metalness={0.25}
                  transparent
                  opacity={0.86}
                />
              </mesh>
              <mesh geometry={geos.fileTabGeo} position={[tabX, 0.525, 0]}>
                <meshPhysicalMaterial
                  ref={(el) => {
                    fileTabMatRefs.current[idx] = el;
                  }}
                  color={scenario.accentHex}
                  emissive={scenario.accentHex}
                  emissiveIntensity={0.10}
                  roughness={0.26}
                  metalness={0.38}
                  transmission={0.22}
                  thickness={0.04}
                  transparent
                  opacity={0.92}
                />
              </mesh>
            </group>
          );
        })}

        {/* Three Floating Scalable Smoked-Glass Archival Monoliths */}
        {PORTAL_SCENARIOS.map((scenario, idx) => {
          return (
            <group
              key={`panel-${scenario.id}`}
              ref={(el) => {
                panelGroupRefs.current[idx] = el;
              }}
              visible={false}
              position={[EQUAL_X_POSITIONS[idx], EQUAL_Y, EQUAL_Z]}
              rotation={[0, 0, 0]}
              onClick={(e) => {
                if (phase !== "three_realities") return;
                e.stopPropagation();
                if (activePortalId !== scenario.id) {
                  onActivePortalChange(scenario.id);
                }
              }}
            >
              {/* Translucent smoked-glass rectangular archival slab */}
              <mesh
                ref={(el) => {
                  panelGlassMeshRefs.current[idx] = el;
                }}
                geometry={geos.unitGlass}
                castShadow
                receiveShadow
              >
                <meshPhysicalMaterial
                  ref={(el) => {
                    panelGlassMatRefs.current[idx] = el;
                  }}
                  roughnessMap={surfaceMaps.smokedGlass.roughnessMap}
                  bumpMap={surfaceMaps.smokedGlass.bumpMap}
                  bumpScale={0.0007}
                  color="#161d27"
                  emissive={scenario.accentHex}
                  emissiveIntensity={0.022}
                  roughness={0.22}
                  metalness={0.16}
                  transmission={0.38}
                  thickness={0.22}
                  ior={1.50}
                  clearcoat={0.54}
                  clearcoatRoughness={0.18}
                  transparent
                  opacity={0}
                  envMapIntensity={1.18}
                />
              </mesh>

              {/* Restrained optical light inlay along top rail */}
              <mesh
                ref={(el) => {
                  panelTopRimRefs.current[idx] = el;
                }}
                geometry={geos.unitTopInlay}
                material={panelSharedMats[idx].inlay}
              />
              {/* Machined brushed-titanium bottom & vertical frame mullions */}
              <mesh
                ref={(el) => {
                  panelBottomRimRefs.current[idx] = el;
                }}
                geometry={geos.unitBottomEdge}
                material={panelSharedMats[idx].mullion}
              />
              <mesh
                ref={(el) => {
                  panelLeftRimRefs.current[idx] = el;
                }}
                geometry={geos.unitVertMullion}
                material={panelSharedMats[idx].mullion}
              />
              <mesh
                ref={(el) => {
                  panelRightRimRefs.current[idx] = el;
                }}
                geometry={geos.unitVertMullion}
                material={panelSharedMats[idx].mullion}
              />

              {/* Top and bottom machined brushed-titanium cap rails */}
              <mesh
                ref={(el) => {
                  panelTopCapRefs.current[idx] = el;
                }}
                geometry={geos.unitCapRail}
                material={panelSharedMats[idx].cap}
                castShadow
              />
              <mesh
                ref={(el) => {
                  panelBottomCapRefs.current[idx] = el;
                }}
                geometry={geos.unitCapRail}
                material={panelSharedMats[idx].cap}
                castShadow
              />
            </group>
          );
        })}
      </group>
    </group>
  );
}
