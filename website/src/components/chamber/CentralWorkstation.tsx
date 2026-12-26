"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import {
  createNewspaperTexture,
  createWorkstationScreenTexture,
} from "./materials";

/**
 * Central sculpted research workstation, ergonomic chair, integrated physical keyboard,
 * subtle dark idle display, and folded physical newspaper placeholder.
 * Positioned slightly closer to the visitor's starting point at [0, 0, 0.72].
 */
export function CentralWorkstation() {
  const screenTexture = useMemo(() => {
    const tex = createWorkstationScreenTexture();
    tex.wrapS = THREE.RepeatWrapping;
    tex.repeat.x = -1;
    tex.offset.x = 1;
    return tex;
  }, []);
  const newspaperTexture = useMemo(() => createNewspaperTexture(), []);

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
        <mesh position={[0.02, 0.7505, 0.228]}>
          <boxGeometry args={[0.422, 0.002, 0.154]} />
          <meshStandardMaterial color="#0c0f14" roughness={0.85} metalness={0.1} />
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

          {/* Curved display wing & restrained dark-graphite idle research interface */}
          <group position={[0, 0.36, 0.012]} rotation={[-0.05, 0, 0]}>
            {/* Active inner curved screen surface (facing +Z) */}
            <mesh geometry={curvedDisplayGeometry}>
              <meshStandardMaterial
                map={screenTexture}
                emissiveMap={screenTexture}
                emissive="#ffffff"
                emissiveIntensity={0.88}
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
                color="#9bb0c4"
                emissive="#8ba2b8"
                emissiveIntensity={0.32}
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

/**
 * Integrated physical keyboard recessed into a clean matte bezel with instanced physical keycaps.
 * Zero RGB glow.
 */
function IntegratedKeyboard({ position }: { position: [number, number, number] }) {
  const keysRef = useRef<THREE.InstancedMesh>(null);
  const rows = 5;
  const cols = 14;
  const totalKeys = rows * cols;

  useEffect(() => {
    const mesh = keysRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    let idx = 0;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        // Spacebar cluster on bottom row
        if (r === rows - 1 && c >= 4 && c <= 8) {
          if (c === 6) {
            dummy.position.set(
              (c - (cols - 1) / 2) * 0.027,
              0.0045,
              (r - (rows - 1) / 2) * 0.025
            );
            dummy.scale.set(4.8, 1, 1);
            dummy.updateMatrix();
            mesh.setMatrixAt(idx++, dummy.matrix);
          } else {
            dummy.position.set(0, -1, 0);
            dummy.scale.set(0.001, 0.001, 0.001);
            dummy.updateMatrix();
            mesh.setMatrixAt(idx++, dummy.matrix);
          }
          continue;
        }

        dummy.position.set(
          (c - (cols - 1) / 2) * 0.027,
          0.0045,
          (r - (rows - 1) / 2) * 0.025
        );
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        mesh.setMatrixAt(idx++, dummy.matrix);
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, []);

  return (
    <group position={position} rotation={[0.04, 0, 0]}>
      {/* Recessed anodized aluminum frame */}
      <mesh position={[0, 0.001, 0]} receiveShadow>
        <boxGeometry args={[0.41, 0.008, 0.146]} />
        <meshStandardMaterial color="#2b313b" roughness={0.42} metalness={0.68} />
      </mesh>
      {/* Dark key-well bed */}
      <mesh position={[0, 0.004, 0]}>
        <boxGeometry args={[0.39, 0.004, 0.132]} />
        <meshStandardMaterial color="#0e1014" roughness={0.85} metalness={0.1} />
      </mesh>
      {/* Physical matte charcoal keycaps */}
      <instancedMesh ref={keysRef} args={[undefined, undefined, totalKeys]} castShadow>
        <boxGeometry args={[0.022, 0.006, 0.020]} />
        <meshStandardMaterial color="#1b1f26" roughness={0.62} metalness={0.22} />
      </instancedMesh>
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
