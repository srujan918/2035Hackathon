"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import gsap from "gsap";
import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { ChamberPhase } from "./chamberTypes";
import {
  createNewspaperTexture,
  drawWorkstationTerminalCanvas,
  TERMINAL_CANVAS_HEIGHT,
  TERMINAL_CANVAS_WIDTH,
  type WorkstationTerminalRenderState,
} from "./materials";

export interface CentralWorkstationProps {
  /** Current interaction stage of the chamber experience. */
  phase: ChamberPhase;
  /** Triggered when the visitor clicks the idle monitor START interface. */
  onMonitorActivate?: () => void;
  /** Triggered once `/start` -> `COMMAND ACCEPTED` -> `INITIALISING...` finishes. */
  onCommandExecuted?: () => void;
}

/**
 * Central sculpted research workstation, ergonomic chair, sculpted physical keyboard,
 * interactive dark institutional display, folded newspaper placeholder, and brief typing hands.
 * Positioned at [0, 0, 0.72].
 */
export function CentralWorkstation({
  phase,
  onMonitorActivate,
  onCommandExecuted,
}: CentralWorkstationProps) {
  const newspaperTexture = useMemo(() => createNewspaperTexture(), []);

  const screenMaterialRef = useRef<THREE.MeshStandardMaterial>(null);
  const chinMaterialRef = useRef<THREE.MeshStandardMaterial>(null);
  const screenSurfaceRef = useRef<{
    ctx: CanvasRenderingContext2D | null;
    texture: THREE.CanvasTexture;
  } | null>(null);
  const terminalStateRef = useRef<WorkstationTerminalRenderState>({
    illumination: 0,
    hoverProgress: 0,
    startPromptOpacity: 1,
    commandBlockOpacity: 0,
    promptOpacity: 0,
    typedChars: 0,
    acceptedOpacity: 0,
    initialisingOpacity: 0,
    initProgress: 0,
    cursorVisible: true,
  });
  const hoverTargetRef = useRef(0);
  const dirtyRef = useRef(true);
  const lastCursorRef = useRef(true);
  const reducedMotionRef = useRef(false);
  const onCommandExecutedRef = useRef(onCommandExecuted);

  useEffect(() => {
    onCommandExecutedRef.current = onCommandExecuted;
  }, [onCommandExecuted]);

  // Ensure cursor resets if we leave idle (e.g. clicking monitor or unmount)
  useEffect(() => {
    if (phase !== "idle") {
      hoverTargetRef.current = 0;
      document.body.style.cursor = "auto";
    }
    return () => {
      document.body.style.cursor = "auto";
    };
  }, [phase]);

  // Create & bind offscreen terminal CanvasTexture cleanly, handle reduced-motion, and dispose on unmount
  useEffect(() => {
    const canvas = document.createElement("canvas");
    canvas.width = TERMINAL_CANVAS_WIDTH;
    canvas.height = TERMINAL_CANVAS_HEIGHT;
    const ctx = canvas.getContext("2d");

    const mq =
      typeof window !== "undefined"
        ? window.matchMedia("(prefers-reduced-motion: reduce)")
        : null;
    const syncMotionPref = () => {
      reducedMotionRef.current = Boolean(mq?.matches);
      dirtyRef.current = true;
    };
    syncMotionPref();
    mq?.addEventListener("change", syncMotionPref);

    if (ctx) {
      drawWorkstationTerminalCanvas(ctx, terminalStateRef.current);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    tex.wrapS = THREE.RepeatWrapping;
    tex.repeat.x = -1;
    tex.offset.x = 1;
    tex.needsUpdate = true;

    screenSurfaceRef.current = { ctx, texture: tex };

    const mat = screenMaterialRef.current;
    if (mat) {
      mat.color.set("#ffffff");
      mat.map = tex;
      mat.emissiveMap = tex;
      mat.emissive.set("#ffffff");
      mat.needsUpdate = true;
    }

    return () => {
      mq?.removeEventListener("change", syncMotionPref);
      screenSurfaceRef.current = null;
      if (mat) {
        mat.map = null;
        mat.emissiveMap = null;
        mat.needsUpdate = true;
      }
      tex.dispose();
    };
  }, []);

  // Reset terminal cleanly back to Stage 1 idle START state when returning to idle/waking
  useEffect(() => {
    if (phase !== "waking" && phase !== "idle") return;
    const termState = terminalStateRef.current;
    termState.illumination = 0;
    termState.hoverProgress = 0;
    termState.startPromptOpacity = 1;
    termState.commandBlockOpacity = 0;
    termState.promptOpacity = 0;
    termState.typedChars = 0;
    termState.acceptedOpacity = 0;
    termState.initialisingOpacity = 0;
    termState.initProgress = 0;
    dirtyRef.current = true;
  }, [phase]);

  // Run Stage 2 automated command entry when visitor clicks the monitor (`phase === "typing"`)
  // and sustain `INITIALISING HUMAN FUTURES ARCHIVE...` smoothly through Stage 3 zoom (`zooming_in`).
  useEffect(() => {
    if (phase !== "typing" && phase !== "zooming_in") return;

    const termState = terminalStateRef.current;
    const markDirty = () => {
      dirtyRef.current = true;
    };

    if (phase === "zooming_in") {
      termState.illumination = 1;
      termState.hoverProgress = 0;
      termState.startPromptOpacity = 0;
      termState.commandBlockOpacity = 0;
      termState.initialisingOpacity = 1;
      markDirty();

      const tween = gsap.to(termState, {
        initProgress: 1,
        duration: 1.2,
        ease: "power1.out",
        onUpdate: markDirty,
      });

      return () => {
        tween.kill();
      };
    }

    if (reducedMotionRef.current) {
      let midTimer = 0;
      let endTimer = 0;
      termState.illumination = 1;
      termState.hoverProgress = 0;
      termState.startPromptOpacity = 0;
      termState.commandBlockOpacity = 1;
      termState.promptOpacity = 1;
      termState.typedChars = 6;
      termState.acceptedOpacity = 1;
      markDirty();

      midTimer = window.setTimeout(() => {
        termState.commandBlockOpacity = 0;
        termState.initialisingOpacity = 1;
        termState.initProgress = 0.72;
        markDirty();
      }, 420);

      endTimer = window.setTimeout(() => {
        onCommandExecutedRef.current?.();
      }, 850);

      return () => {
        window.clearTimeout(midTimer);
        window.clearTimeout(endTimer);
      };
    }

    const tl = gsap.timeline({ onUpdate: markDirty });

    // 1. Gently illuminate monitor, crossfade START out, reveal `> /start` directly
    tl.call(
      () => {
        termState.commandBlockOpacity = 1;
        markDirty();
      },
      undefined,
      0
    )
      .to(
        termState,
        {
          illumination: 1,
          hoverProgress: 0,
          startPromptOpacity: 0,
          duration: 0.24,
          ease: "power2.out",
        },
        0
      )
      .to(
        termState,
        {
          promptOpacity: 1,
          duration: 0.16,
          ease: "sine.out",
        },
        0.10
      )
      .to(
        termState,
        {
          typedChars: 6,
          duration: 0.18,
          ease: "none",
        },
        0.22
      )
      // 2. Display COMMAND ACCEPTED
      .to(
        termState,
        {
          acceptedOpacity: 1,
          duration: 0.20,
          ease: "power2.out",
        },
        0.48
      )
      // 3. Display INITIALISING HUMAN FUTURES ARCHIVE...
      .to(
        termState,
        {
          commandBlockOpacity: 0,
          duration: 0.28,
          ease: "sine.inOut",
        },
        0.96
      )
      .to(
        termState,
        {
          initialisingOpacity: 1,
          duration: 0.30,
          ease: "power2.out",
        },
        1.14
      )
      .to(
        termState,
        {
          initProgress: 0.72,
          duration: 0.65,
          ease: "power1.out",
        },
        1.20
      )
      // 4. Hand off seamlessly into camera zoom into monitor
      .call(
        () => {
          onCommandExecutedRef.current?.();
        },
        undefined,
        1.62
      );

    return () => {
      tl.kill();
    };
  }, [phase]);

  // Smooth hover easing + restrained cursor blink & canvas texture updates only when dirty
  useFrame(({ clock }, delta) => {
    const termState = terminalStateRef.current;

    const targetHover = phase === "idle" ? hoverTargetRef.current : 0;
    if (Math.abs(termState.hoverProgress - targetHover) > 0.004) {
      const dt = Math.min(delta, 0.05);
      termState.hoverProgress = THREE.MathUtils.lerp(
        termState.hoverProgress,
        targetHover,
        1 - Math.exp(-10 * dt)
      );
      dirtyRef.current = true;
    }

    const isTypingOrComplete =
      termState.promptOpacity > 0.2 && termState.acceptedOpacity < 0.4;
    const cursorNow = reducedMotionRef.current
      ? true
      : isTypingOrComplete
        ? true
        : Math.floor(clock.elapsedTime / 0.56) % 2 === 0;

    if (cursorNow !== lastCursorRef.current) {
      lastCursorRef.current = cursorNow;
      termState.cursorVisible = cursorNow;
      dirtyRef.current = true;
    }

    if (!dirtyRef.current) return;
    dirtyRef.current = false;

    const surface = screenSurfaceRef.current;
    if (surface?.ctx) {
      drawWorkstationTerminalCanvas(surface.ctx, termState);
      surface.texture.needsUpdate = true;
    }

    if (screenMaterialRef.current) {
      screenMaterialRef.current.emissiveIntensity =
        0.78 + termState.illumination * 0.48 + termState.hoverProgress * 0.16;
    }
    if (chinMaterialRef.current) {
      chinMaterialRef.current.emissiveIntensity =
        0.28 + termState.illumination * 0.28 + termState.hoverProgress * 0.12;
    }
  });

  // Sculpted wide curved research console deck (swept front arc, chamfered metallic trim band, & under-chassis)
  const { tabletopGeometry, bezelRimGeometry, underChassisGeometry } = useMemo(() => {
    const buildDeckShape = (w: number, d: number, r: number) => {
      const shape = new THREE.Shape();
      // Gently swept rear contour
      shape.moveTo(-w / 2 + r, -d / 2 + 0.04);
      shape.bezierCurveTo(
        -w * 0.22,
        -d / 2 - 0.02,
        w * 0.22,
        -d / 2 - 0.02,
        w / 2 - r,
        -d / 2 + 0.04
      );
      shape.quadraticCurveTo(w / 2, -d / 2 + 0.04, w / 2, -d / 2 + 0.04 + r);
      shape.lineTo(w / 2 - 0.05, d / 2 - r);
      shape.quadraticCurveTo(w / 2 - 0.05, d / 2, w / 2 - 0.05 - r, d / 2);
      // Graceful ergonomic curved front sweep
      shape.bezierCurveTo(
        w * 0.24,
        d / 2 - 0.072,
        -w * 0.24,
        d / 2 - 0.072,
        -w / 2 + 0.05 + r,
        d / 2
      );
      shape.quadraticCurveTo(-w / 2 + 0.05, d / 2, -w / 2 + 0.05, d / 2 - r);
      shape.lineTo(-w / 2, -d / 2 + 0.04 + r);
      shape.quadraticCurveTo(-w / 2, -d / 2 + 0.04, -w / 2 + r, -d / 2 + 0.04);
      return shape;
    };

    const topGeom = new THREE.ExtrudeGeometry(buildDeckShape(2.18, 0.88, 0.16), {
      depth: 0.032,
      bevelEnabled: true,
      bevelThickness: 0.014,
      bevelSize: 0.016,
      bevelSegments: 5,
      curveSegments: 28,
    });
    topGeom.rotateX(Math.PI / 2);
    topGeom.computeVertexNormals();

    // Precision brushed-metallic transition inlay band wrapping the sculpted front & side contour
    const rimGeom = new THREE.ExtrudeGeometry(buildDeckShape(2.165, 0.865, 0.155), {
      depth: 0.009,
      bevelEnabled: true,
      bevelThickness: 0.003,
      bevelSize: 0.005,
      bevelSegments: 2,
      curveSegments: 28,
    });
    rimGeom.rotateX(Math.PI / 2);
    rimGeom.computeVertexNormals();

    // Inset metallic under-chassis cradle giving crisp architectural undercut thickness
    const underGeom = new THREE.ExtrudeGeometry(buildDeckShape(1.92, 0.70, 0.13), {
      depth: 0.034,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.008,
      bevelSegments: 3,
      curveSegments: 24,
    });
    underGeom.rotateX(Math.PI / 2);
    underGeom.computeVertexNormals();

    return {
      tabletopGeometry: topGeom,
      bezelRimGeometry: rimGeom,
      underChassisGeometry: underGeom,
    };
  }, []);

  // Sculpted cantilevered side-wing support legs (sleek swept architectural pylons)
  const pedestalLegGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-0.33, 0.0);
    shape.lineTo(0.24, 0.0);
    shape.bezierCurveTo(0.22, 0.24, 0.18, 0.46, 0.28, 0.70);
    shape.lineTo(-0.24, 0.70);
    shape.bezierCurveTo(-0.32, 0.46, -0.35, 0.22, -0.33, 0.0);

    const geom = new THREE.ExtrudeGeometry(shape, {
      depth: 0.088,
      bevelEnabled: true,
      bevelThickness: 0.014,
      bevelSize: 0.014,
      bevelSegments: 4,
      curveSegments: 20,
    });
    geom.rotateY(Math.PI / 2);
    geom.translate(-0.044, 0, 0);
    geom.computeVertexNormals();
    return geom;
  }, []);

  // Gently curved integrated architectural display surface & perimeter bezel frame
  const { curvedDisplayGeometry, curvedRimGeometry } = useMemo(() => {
    const radius = 2.4;
    const width = 1.06;
    const height = 0.41;
    const arc = width / radius;
    const dispGeom = new THREE.CylinderGeometry(
      radius,
      radius,
      height,
      48,
      1,
      true,
      Math.PI - arc / 2,
      arc
    );
    dispGeom.translate(0, 0, radius);

    const rimArc = (width + 0.024) / radius;
    const rimGeom = new THREE.CylinderGeometry(
      radius + 0.008,
      radius + 0.008,
      height + 0.022,
      48,
      1,
      true,
      Math.PI - rimArc / 2,
      rimArc
    );
    rimGeom.translate(0, 0, radius + 0.008);

    return { curvedDisplayGeometry: dispGeom, curvedRimGeometry: rimGeom };
  }, []);

  return (
    <group name="central-workstation" position={[0, 0, 0.72]}>
      {/* Sculpted Advanced Research Console */}
      <group name="sculpted-console">
        {/* Main sculpted graphite deck (top surface sits at y = 0.75m) */}
        <mesh
          geometry={tabletopGeometry}
          position={[0, 0.736, 0]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial
            color="#1b2029"
            roughness={0.56}
            metalness={0.24}
            envMapIntensity={0.46}
          />
        </mesh>

        {/* Precision brushed pewter metallic inlay trim band along sculpted deck edge */}
        <mesh geometry={bezelRimGeometry} position={[0, 0.706, 0]} receiveShadow>
          <meshStandardMaterial
            color="#586373"
            roughness={0.30}
            metalness={0.80}
            envMapIntensity={0.85}
          />
        </mesh>

        {/* Inset brushed-graphite structural under-chassis belly */}
        <mesh
          geometry={underChassisGeometry}
          position={[0, 0.696, -0.02]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial
            color="#363e4b"
            roughness={0.38}
            metalness={0.72}
            envMapIntensity={0.7}
          />
        </mesh>

        {/* Subtle recessed hairline architectural under-deck illumination strip */}
        <mesh position={[0, 0.696, -0.24]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.42, 0.012]} />
          <meshStandardMaterial
            color="#9db1c4"
            emissive="#8ba2b8"
            emissiveIntensity={0.28}
            roughness={0.4}
          />
        </mesh>

        {/* Left and right sculpted wing pedestal legs */}
        <mesh
          geometry={pedestalLegGeometry}
          position={[-0.76, 0, -0.03]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color="#1e232b" roughness={0.5} metalness={0.38} />
        </mesh>
        <mesh
          geometry={pedestalLegGeometry}
          position={[0.76, 0, -0.03]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color="#1e232b" roughness={0.5} metalness={0.38} />
        </mesh>

        {/* Muted brushed silver foot glides */}
        {[-0.76, 0.76].map((x, idx) => (
          <mesh key={idx} position={[x, 0.012, -0.04]} castShadow receiveShadow>
            <boxGeometry args={[0.145, 0.024, 0.68]} />
            <meshStandardMaterial color="#4f5866" roughness={0.35} metalness={0.76} />
          </mesh>
        ))}

        {/* Tapered structural cross-bridge & cable spine connecting both legs */}
        <mesh position={[0, 0.43, -0.22]} castShadow receiveShadow>
          <boxGeometry args={[1.44, 0.40, 0.045]} />
          <meshStandardMaterial color="#1b2028" roughness={0.62} metalness={0.28} />
        </mesh>
        <mesh position={[0, 0.60, -0.20]} castShadow>
          <boxGeometry args={[1.46, 0.022, 0.06]} />
          <meshStandardMaterial color="#444d5b" roughness={0.38} metalness={0.74} />
        </mesh>

        {/* Flush machined console pocket & integrated physical keyboard */}
        <mesh position={[0.02, 0.749, 0.228]} receiveShadow>
          <boxGeometry args={[0.45, 0.004, 0.174]} />
          <meshStandardMaterial color="#46505e" roughness={0.34} metalness={0.76} />
        </mesh>
        <mesh position={[0.02, 0.7505, 0.228]} receiveShadow>
          <boxGeometry args={[0.426, 0.002, 0.158]} />
          <meshStandardMaterial color="#0b0e13" roughness={0.85} metalness={0.14} />
        </mesh>
        <IntegratedKeyboard position={[0.02, 0.7515, 0.228]} />

        {/* Integrated Sculpted Console Display Wing (mounted directly into rear console bay) */}
        <group position={[0, 0.75, -0.27]}>
          {/* Molded rear console docking plinth integrated into deck surface */}
          <mesh position={[0, 0.014, -0.018]} castShadow receiveShadow>
            <boxGeometry args={[0.44, 0.028, 0.15]} />
            <meshStandardMaterial color="#2a303b" roughness={0.42} metalness={0.65} />
          </mesh>
          <mesh position={[0, 0.029, -0.018]} receiveShadow>
            <boxGeometry args={[0.452, 0.004, 0.158]} />
            <meshStandardMaterial color="#556070" roughness={0.32} metalness={0.80} />
          </mesh>
          {/* Tapered cast-aluminum cantilevered display wing emerging from console bay */}
          <mesh position={[0, 0.18, -0.062]} rotation={[-0.12, 0, 0]} castShadow>
            <boxGeometry args={[0.20, 0.34, 0.038]} />
            <meshStandardMaterial color="#4b5463" roughness={0.34} metalness={0.78} />
          </mesh>
          {/* Integrated rear structural spine coupling */}
          <mesh position={[0, 0.33, -0.038]} castShadow>
            <boxGeometry args={[0.34, 0.095, 0.044]} />
            <meshStandardMaterial color="#343b46" roughness={0.38} metalness={0.74} />
          </mesh>

          {/* Curved display wing & restrained dark-graphite interactive research interface */}
          <group position={[0, 0.36, 0.012]} rotation={[-0.05, 0, 0]}>
            {/* Active inner curved screen surface (facing +Z) */}
            <mesh
              geometry={curvedDisplayGeometry}
              onPointerOver={(e) => {
                if (phase !== "idle") return;
                e.stopPropagation();
                hoverTargetRef.current = 1;
                document.body.style.cursor = "pointer";
              }}
              onPointerOut={() => {
                hoverTargetRef.current = 0;
                document.body.style.cursor = "auto";
              }}
              onClick={(e) => {
                if (phase !== "idle" || e.delta > 6) return;
                e.stopPropagation();
                hoverTargetRef.current = 0;
                document.body.style.cursor = "auto";
                onMonitorActivate?.();
              }}
            >
              <meshStandardMaterial
                ref={screenMaterialRef}
                color="#0b0e14"
                emissive="#000000"
                emissiveIntensity={0.78}
                roughness={0.28}
                metalness={0.08}
                side={THREE.BackSide}
              />
            </mesh>
            {/* Precision anodized graphite perimeter chassis wrapping the curved screen */}
            <mesh geometry={curvedRimGeometry} position={[0, 0, -0.004]}>
              <meshStandardMaterial
                color="#2c323d"
                roughness={0.36}
                metalness={0.76}
                side={THREE.DoubleSide}
              />
            </mesh>
            {/* Subtle recessed micro status hairline along bottom display chin */}
            <mesh position={[0, -0.212, 0.004]}>
              <boxGeometry args={[0.24, 0.003, 0.004]} />
              <meshStandardMaterial
                ref={chinMaterialRef}
                color="#9bb0c4"
                emissive="#8ba2b8"
                emissiveIntensity={0.28}
              />
            </mesh>
          </group>
        </group>

        {/* Physical Newspaper Folded in Half */}
        <FoldedNewspaper
          texture={newspaperTexture}
          position={[-0.58, 0.752, 0.14]}
          rotationY={0.24}
        />
      </group>

      {/* Ergonomic Research Chair positioned in front of workstation */}
      <ErgonomicChair position={[0.24, 0, 0.84]} rotationY={-0.34} />
    </group>
  );
}

interface KeyPlacement {
  x: number;
  z: number;
  units: number;
  row: number;
  tone: "alpha" | "mod";
  isSpacebar?: boolean;
}

const KEY_UNIT_X = 0.0252;
const KEY_UNIT_Z = 0.0250;
const KEY_GAP = 0.0038;
const KEY_DEPTH = KEY_UNIT_Z - KEY_GAP;
const KEY_HEIGHT = 0.0102;
const ROW_TILTS = [-0.048, -0.022, 0.0, 0.024, 0.032];

/**
 * Generates a realistic sculpted PBT keycap geometry with rounded corners, tapered walls,
 * smooth upper shoulder chamfer, and a concave top dish (or convex thumb bar for the spacebar).
 */
function createSculptedKeycapGeometry(
  units: number,
  isSpacebar = false
): THREE.BufferGeometry {
  const w = units * KEY_UNIT_X - KEY_GAP;
  const d = KEY_DEPTH;
  const h = KEY_HEIGHT;
  const segX = Math.max(10, Math.round(units * 10));
  const segY = 5;
  const segZ = 10;

  const raw = new THREE.BoxGeometry(1, 1, 1, segX, segY, segZ);
  const pos = raw.attributes.position;
  const rBase = 0.0022;

  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i); // [-0.5, 0.5]
    const vy = pos.getY(i); // [-0.5, 0.5]
    const vz = pos.getZ(i); // [-0.5, 0.5]

    const t = vy + 0.5; // 0 at base skirt, 1 at top plateau
    const ux = vx * 2;
    const uz = vz * 2;
    const edgeFactor = Math.max(Math.abs(ux), Math.abs(uz));

    // Trapezoidal side-wall taper plus subtle upper-rim lip chamfer
    const wallTaper = 1.0 - 0.16 * Math.pow(t, 0.88);
    const lipCurve = t > 0.82 ? Math.pow((t - 0.82) / 0.18, 2) * 0.0007 : 0;
    const curW = Math.max(0.004, w * wallTaper - lipCurve * 2);
    const curD = Math.max(0.004, d * wallTaper - lipCurve * 2);

    let px = vx * curW;
    let pz = vz * curD;

    // Smooth rounded corners in XZ
    const halfW = curW * 0.5;
    const halfD = curD * 0.5;
    const cornerR = Math.min(rBase, halfW * 0.45, halfD * 0.45);
    const innerX = Math.max(0.0001, halfW - cornerR);
    const innerZ = Math.max(0.0001, halfD - cornerR);
    const cx = THREE.MathUtils.clamp(px, -innerX, innerX);
    const cz = THREE.MathUtils.clamp(pz, -innerZ, innerZ);
    const dx = px - cx;
    const dz = pz - cz;
    const dist = Math.hypot(dx, dz);
    if (dist > cornerR) {
      const scale = cornerR / dist;
      px = cx + dx * scale;
      pz = cz + dz * scale;
    }

    let py = t * h;
    if (t > 0.82) {
      // Softly round top perimeter edge highlight
      const shoulderDrop =
        Math.pow(Math.max(0, (edgeFactor - 0.78) / 0.22), 2) * 0.00042;
      py -= shoulderDrop * ((t - 0.82) / 0.18);
    }

    if (t > 0.99) {
      // Zero at all 4 perimeter edges for a watertight weld with side walls
      const edgeEnv = (1 - ux * ux) * (1 - uz * uz);
      if (isSpacebar) {
        // Gentle ergonomic convex thumb curve along full bar
        const spaceEnv = (1 - Math.pow(ux, 6)) * (1 - uz * uz);
        py += 0.0011 * spaceEnv;
      } else {
        // Subtle 1.35mm concave fingertip dish
        py -= 0.00135 * edgeEnv;
      }
    }

    pos.setXYZ(i, px, py, pz);
  }

  const merged = mergeVertices(raw, 1e-6);
  raw.dispose();
  merged.computeVertexNormals();
  return merged;
}

/**
 * Generates an ANSI 60% compact workstation key layout (5 rows x 15.0u wide).
 */
function buildWorkstationKeyLayout(): KeyPlacement[] {
  const rows: Array<Array<{ units: number; tone: "alpha" | "mod"; isSpacebar?: boolean }>> = [
    [
      { units: 1.0, tone: "mod" },
      ...Array.from({ length: 12 }, () => ({ units: 1.0, tone: "alpha" as const })),
      { units: 2.0, tone: "mod" },
    ],
    [
      { units: 1.5, tone: "mod" },
      ...Array.from({ length: 12 }, () => ({ units: 1.0, tone: "alpha" as const })),
      { units: 1.5, tone: "mod" },
    ],
    [
      { units: 1.75, tone: "mod" },
      ...Array.from({ length: 11 }, () => ({ units: 1.0, tone: "alpha" as const })),
      { units: 2.25, tone: "mod" },
    ],
    [
      { units: 2.25, tone: "mod" },
      ...Array.from({ length: 10 }, () => ({ units: 1.0, tone: "alpha" as const })),
      { units: 1.75, tone: "mod" },
      { units: 1.0, tone: "mod" },
    ],
    [
      { units: 1.25, tone: "mod" },
      { units: 1.25, tone: "mod" },
      { units: 1.25, tone: "mod" },
      { units: 6.25, tone: "alpha", isSpacebar: true },
      { units: 1.25, tone: "mod" },
      { units: 1.25, tone: "mod" },
      { units: 1.25, tone: "mod" },
      { units: 1.25, tone: "mod" },
    ],
  ];

  const placements: KeyPlacement[] = [];
  rows.forEach((rowKeys, rIdx) => {
    let cursorU = -7.5;
    const z = (rIdx - 2) * KEY_UNIT_Z;
    rowKeys.forEach((k) => {
      const centerU = cursorU + k.units * 0.5;
      placements.push({
        x: centerU * KEY_UNIT_X,
        z,
        units: k.units,
        row: rIdx,
        tone: k.tone,
        isSpacebar: k.isSpacebar,
      });
      cursorU += k.units;
    });
  });

  return placements;
}

/**
 * Integrated physical research keyboard with CNC brushed-metal unibody frame, recessed
 * anodized switch plate, sculpted rounded-corner concave keycaps, and properly sized
 * modifier, Enter, Shift, Backspace, Tab, and convex Spacebar geometry. Zero RGB glow.
 */
function IntegratedKeyboard({ position }: { position: [number, number, number] }) {
  const alpha1uRef = useRef<THREE.InstancedMesh>(null);
  const mod125uRef = useRef<THREE.InstancedMesh>(null);

  const {
    frameGeometry,
    innerTrimGeometry,
    keycapsByWidth,
    alpha1uKeys,
    mod125uKeys,
    individualKeys,
  } = useMemo(() => {
    const buildRoundedRectPath = (w: number, d: number, r: number) => {
      const p = new THREE.Shape();
      p.moveTo(-w / 2 + r, -d / 2);
      p.lineTo(w / 2 - r, -d / 2);
      p.quadraticCurveTo(w / 2, -d / 2, w / 2, -d / 2 + r);
      p.lineTo(w / 2, d / 2 - r);
      p.quadraticCurveTo(w / 2, d / 2, w / 2 - r, d / 2);
      p.lineTo(-w / 2 + r, d / 2);
      p.quadraticCurveTo(-w / 2, d / 2, -w / 2, d / 2 - r);
      p.lineTo(-w / 2, -d / 2 + r);
      p.quadraticCurveTo(-w / 2, -d / 2, -w / 2 + r, -d / 2);
      return p;
    };

    // Brushed-metal unibody frame with cutout well around key matrix
    const frameShape = buildRoundedRectPath(0.414, 0.150, 0.010);
    const wellHole = new THREE.Path();
    const wellW = 0.382;
    const wellD = 0.128;
    const wellR = 0.005;
    wellHole.moveTo(-wellW / 2 + wellR, -wellD / 2);
    wellHole.lineTo(wellW / 2 - wellR, -wellD / 2);
    wellHole.quadraticCurveTo(wellW / 2, -wellD / 2, wellW / 2, -wellD / 2 + wellR);
    wellHole.lineTo(wellW / 2, wellD / 2 - wellR);
    wellHole.quadraticCurveTo(wellW / 2, wellD / 2, wellW / 2 - wellR, wellD / 2);
    wellHole.lineTo(-wellW / 2 + wellR, wellD / 2);
    wellHole.quadraticCurveTo(-wellW / 2, wellD / 2, -wellW / 2, wellD / 2 - wellR);
    wellHole.lineTo(-wellW / 2, -wellD / 2 + wellR);
    wellHole.quadraticCurveTo(-wellW / 2, -wellD / 2, -wellW / 2 + wellR, -wellD / 2);
    frameShape.holes.push(wellHole);

    const frameGeom = new THREE.ExtrudeGeometry(frameShape, {
      depth: 0.0075,
      bevelEnabled: true,
      bevelThickness: 0.0016,
      bevelSize: 0.0016,
      bevelSegments: 3,
      curveSegments: 18,
    });
    frameGeom.rotateX(-Math.PI / 2);
    frameGeom.computeVertexNormals();

    // Fine chamfered inner bezel collar surrounding the switch well
    const trimOuter = buildRoundedRectPath(0.387, 0.133, 0.006);
    trimOuter.holes.push(wellHole);
    const trimGeom = new THREE.ExtrudeGeometry(trimOuter, {
      depth: 0.0022,
      bevelEnabled: false,
      curveSegments: 16,
    });
    trimGeom.rotateX(-Math.PI / 2);
    trimGeom.computeVertexNormals();

    const widths: Record<string, THREE.BufferGeometry> = {
      "1.0": createSculptedKeycapGeometry(1.0),
      "1.25": createSculptedKeycapGeometry(1.25),
      "1.5": createSculptedKeycapGeometry(1.5),
      "1.75": createSculptedKeycapGeometry(1.75),
      "2.0": createSculptedKeycapGeometry(2.0),
      "2.25": createSculptedKeycapGeometry(2.25),
      "6.25": createSculptedKeycapGeometry(6.25, true),
    };

    const allKeys = buildWorkstationKeyLayout();
    const alpha1u = allKeys.filter((k) => k.units === 1.0 && k.tone === "alpha");
    const mod125u = allKeys.filter((k) => k.units === 1.25);
    const individual = allKeys.filter(
      (k) => !(k.units === 1.0 && k.tone === "alpha") && k.units !== 1.25
    );

    return {
      frameGeometry: frameGeom,
      innerTrimGeometry: trimGeom,
      keycapsByWidth: widths,
      alpha1uKeys: alpha1u,
      mod125uKeys: mod125u,
      individualKeys: individual,
    };
  }, []);

  useEffect(() => {
    const dummy = new THREE.Object3D();

    const alphaMesh = alpha1uRef.current;
    if (alphaMesh) {
      alpha1uKeys.forEach((k, idx) => {
        dummy.position.set(k.x, 0.0018, k.z);
        dummy.rotation.set(ROW_TILTS[k.row] ?? 0, 0, 0);
        dummy.scale.set(1, k.row === 0 ? 1.06 : 1.0, 1);
        dummy.updateMatrix();
        alphaMesh.setMatrixAt(idx, dummy.matrix);
      });
      alphaMesh.instanceMatrix.needsUpdate = true;
    }

    const modMesh = mod125uRef.current;
    if (modMesh) {
      mod125uKeys.forEach((k, idx) => {
        dummy.position.set(k.x, 0.0018, k.z);
        dummy.rotation.set(ROW_TILTS[k.row] ?? 0, 0, 0);
        dummy.scale.set(1, 1.0, 1);
        dummy.updateMatrix();
        modMesh.setMatrixAt(idx, dummy.matrix);
      });
      modMesh.instanceMatrix.needsUpdate = true;
    }
  }, [alpha1uKeys, mod125uKeys]);

  return (
    <group position={position} rotation={[0.045, 0, 0]} name="integrated-keyboard">
      {/* Recessed matte dark anodized switch-plate trough catching inter-key shadows */}
      <mesh position={[0, 0.0016, 0]} receiveShadow>
        <boxGeometry args={[0.386, 0.0024, 0.132]} />
        <meshStandardMaterial color="#0b0d12" roughness={0.86} metalness={0.20} />
      </mesh>

      {/* Brushed-metal CNC outer unibody enclosure */}
      <mesh geometry={frameGeometry} position={[0, 0.0008, 0]} castShadow receiveShadow>
        <meshStandardMaterial
          color="#464f5e"
          roughness={0.30}
          metalness={0.82}
          envMapIntensity={0.88}
        />
      </mesh>

      {/* Subtle darker anodized inner bezel collar */}
      <mesh geometry={innerTrimGeometry} position={[0, 0.0072, 0]} receiveShadow>
        <meshStandardMaterial
          color="#242a34"
          roughness={0.42}
          metalness={0.68}
          envMapIntensity={0.7}
        />
      </mesh>

      {/* Sculpted 1u matte charcoal alpha keycaps (instanced) */}
      <instancedMesh
        ref={alpha1uRef}
        args={[keycapsByWidth["1.0"], undefined, alpha1uKeys.length]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          color="#232833"
          roughness={0.66}
          metalness={0.08}
          envMapIntensity={0.45}
        />
      </instancedMesh>

      {/* Sculpted 1.25u bottom-row modifier keycaps (instanced) */}
      <instancedMesh
        ref={mod125uRef}
        args={[keycapsByWidth["1.25"], undefined, mod125uKeys.length]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          color="#181c24"
          roughness={0.62}
          metalness={0.12}
          envMapIntensity={0.48}
        />
      </instancedMesh>

      {/* Properly proportioned wide modifier, Enter, Shift, Backspace, Tab, and Spacebar keycaps */}
      {individualKeys.map((k, idx) => {
        const geom = keycapsByWidth[k.units.toFixed(2)] ?? keycapsByWidth[k.units.toFixed(1)];
        const isAlphaTone = k.tone === "alpha";
        return (
          <mesh
            key={idx}
            geometry={geom}
            position={[k.x, 0.0018, k.z]}
            rotation={[ROW_TILTS[k.row] ?? 0, 0, 0]}
            scale={[1, k.row === 0 ? 1.06 : 1.0, 1]}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial
              color={isAlphaTone ? "#232833" : "#181c24"}
              roughness={isAlphaTone ? 0.66 : 0.62}
              metalness={isAlphaTone ? 0.08 : 0.12}
              envMapIntensity={0.46}
            />
          </mesh>
        );
      })}
    </group>
  );
}

/**
 * Physical newspaper folded in half on the workstation surface.
 * Uses curved multi-sheet paper geometry so it reads like real newsprint rather than a rigid box.
 */
function FoldedNewspaper({
  texture,
  position,
  rotationY,
}: {
  texture: THREE.CanvasTexture;
  position: [number, number, number];
  rotationY: number;
}) {
  // Build upper arched half-sheet and lower resting stack with soft natural fold curvature
  const { upperSheet, lowerBlock } = useMemo(() => {
    const w = 0.31;
    const d = 0.22;
    const segX = 16;
    const segZ = 16;

    const top = new THREE.PlaneGeometry(w, d, segX, segZ);
    top.rotateX(-Math.PI / 2);
    const pos = top.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      // Fold crease sits along -Z edge (z = -d/2); gentle arch peaks near fold then settles
      const t = (z + d / 2) / d; // 0 at crease, 1 at open edge
      const arch = Math.sin(t * Math.PI) * 0.0085 + (1 - t) * 0.004;
      const subtleRipple = Math.sin(x * 18) * 0.0008 * t;
      pos.setY(i, 0.011 + arch + subtleRipple);
    }
    top.computeVertexNormals();

    const bottom = new THREE.PlaneGeometry(w, d, 8, 8);
    bottom.rotateX(-Math.PI / 2);

    return { upperSheet: top, lowerBlock: bottom };
  }, []);

  return (
    <group position={position} rotation={[0, rotationY, 0]} name="folded-newspaper">
      {/* Subtle folded inner-pages volume block (paper edges) */}
      <mesh position={[0, 0.0055, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.306, 0.0095, 0.214]} />
        <meshStandardMaterial color="#c4bfb2" roughness={0.95} metalness={0.0} />
      </mesh>
      {/* Rounded fold spine along -Z edge */}
      <mesh position={[0, 0.0065, -0.108]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.0065, 0.0065, 0.308, 12]} />
        <meshStandardMaterial color="#d2cdc0" roughness={0.94} metalness={0.0} />
      </mesh>
      {/* Top printed front sheet with natural paper curvature */}
      <mesh geometry={upperSheet} castShadow receiveShadow>
        <meshStandardMaterial
          map={texture}
          roughness={0.94}
          metalness={0.0}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* Lower edge reference */}
      <mesh geometry={lowerBlock} position={[0, 0.0005, 0]} receiveShadow>
        <meshStandardMaterial color="#bbb5a8" roughness={0.95} metalness={0.0} />
      </mesh>
    </group>
  );
}

/**
 * Sculpted ergonomic research chair in dark charcoal textile and brushed aluminum.
 */
function ErgonomicChair({
  position,
  rotationY,
}: {
  position: [number, number, number];
  rotationY: number;
}) {
  // Contoured backrest profile (concave cradle facing -Z toward the desk)
  const backrestGeometry = useMemo(() => {
    const geom = new THREE.CylinderGeometry(0.40, 0.40, 0.46, 24, 1, true, -0.56, 1.12);
    // Translate so the arc center sits at local origin rather than z = +0.40
    geom.translate(0, 0, -0.40);
    return geom;
  }, []);

  // Contoured seat cushion
  const seatGeometry = useMemo(() => {
    const w = 0.46;
    const d = 0.44;
    const r = 0.08;
    const s = new THREE.Shape();
    s.moveTo(-w / 2 + r, -d / 2);
    s.lineTo(w / 2 - r, -d / 2);
    s.quadraticCurveTo(w / 2, -d / 2, w / 2, -d / 2 + r);
    s.lineTo(w / 2, d / 2 - r);
    s.quadraticCurveTo(w / 2, d / 2, w / 2 - r, d / 2);
    s.lineTo(-w / 2 + r, d / 2);
    s.quadraticCurveTo(-w / 2, d / 2, -w / 2, d / 2 - r);
    s.lineTo(-w / 2, -d / 2 + r);
    s.quadraticCurveTo(-w / 2, -d / 2, -w / 2 + r, -d / 2);

    const geom = new THREE.ExtrudeGeometry(s, {
      depth: 0.045,
      bevelEnabled: true,
      bevelThickness: 0.018,
      bevelSize: 0.018,
      bevelSegments: 4,
    });
    geom.rotateX(Math.PI / 2);
    geom.computeVertexNormals();
    return geom;
  }, []);

  const spokeAngles = useMemo(() => [0, 1, 2, 3, 4].map((i) => (i * Math.PI * 2) / 5), []);

  return (
    <group position={position} rotation={[0, rotationY, 0]} name="ergonomic-chair">
      {/* 5-star cast aluminum base & casters */}
      {spokeAngles.map((a, idx) => (
        <group key={idx} rotation={[0, a, 0]}>
          <mesh position={[0, 0.055, 0.16]} rotation={[0.14, 0, 0]} castShadow>
            <boxGeometry args={[0.036, 0.026, 0.30]} />
            <meshStandardMaterial color="#4e5662" roughness={0.34} metalness={0.78} />
          </mesh>
          <mesh position={[0, 0.022, 0.295]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.022, 0.022, 0.032, 16]} />
            <meshStandardMaterial color="#1a1d22" roughness={0.7} metalness={0.2} />
          </mesh>
        </group>
      ))}

      {/* Central pneumatic column */}
      <mesh position={[0, 0.24, 0]} castShadow>
        <cylinderGeometry args={[0.028, 0.034, 0.38, 20]} />
        <meshStandardMaterial color="#343a44" roughness={0.38} metalness={0.72} />
      </mesh>

      {/* Seat cushion (chair faces -Z toward console) */}
      <mesh geometry={seatGeometry} position={[0, 0.455, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#272c36" roughness={0.82} metalness={0.06} />
      </mesh>

      {/* Aluminum backrest spine */}
      <mesh position={[0, 0.56, 0.24]} rotation={[0.18, 0, 0]} castShadow>
        <boxGeometry args={[0.055, 0.36, 0.028]} />
        <meshStandardMaterial color="#596372" roughness={0.34} metalness={0.78} />
      </mesh>

      {/* Sculpted curved ergonomic backrest */}
      <mesh
        geometry={backrestGeometry}
        position={[0, 0.78, 0.22]}
        rotation={[-0.08, 0, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          color="#2f3643"
          roughness={0.76}
          metalness={0.1}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Brushed aluminum upper edge trim along backrest top */}
      <mesh position={[0, 1.01, 0.205]} rotation={[-0.08, 0, 0]} castShadow>
        <boxGeometry args={[0.42, 0.014, 0.018]} />
        <meshStandardMaterial color="#5c6676" roughness={0.34} metalness={0.78} />
      </mesh>

      {/* Subtle left & right armrests */}
      {[-0.25, 0.25].map((x, idx) => (
        <group key={idx} position={[x, 0.56, 0.01]}>
          <mesh position={[0, -0.06, 0.04]} castShadow>
            <boxGeometry args={[0.024, 0.14, 0.03]} />
            <meshStandardMaterial color="#48505c" roughness={0.36} metalness={0.75} />
          </mesh>
          <mesh position={[0, 0.015, 0]} castShadow>
            <boxGeometry args={[0.055, 0.022, 0.22]} />
            <meshStandardMaterial color="#1c2027" roughness={0.74} metalness={0.12} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
