"use client";

import { Environment, Lightformer } from "@react-three/drei";

/**
 * Cool, neutral white architectural lighting for the enclosed research chamber:
 * - Soft indirect circular ceiling oculus illumination
 * - Balanced perimeter cove fill lighting the continuous curved charcoal walls
 * - Subtle localized lighting along the recessed rear vertical wall coves
 * - Understated controlled light over the right-side particle brain display case
 *
 * Keeps the studio/architectural <Environment> reflections mounted across both chamber
 * and archive stages while isolating room lights and fog to the chamber view.
 */
export function ChamberLighting({ isArchiveView = false }: { isArchiveView?: boolean }) {
  return (
    <group name="chamber-lighting">
      <color attach="background" args={[isArchiveView ? "#0b0d11" : "#0d1016"]} />
      {!isArchiveView && (
        <>
          <fog attach="fog" args={["#0d1016", 12, 26]} />

          {/* Balanced cool-neutral ambient bounce lifting deep charcoal shadows without flattening depth */}
          <hemisphereLight args={["#dde6f2", "#222833", 1.12]} />

          {/* Main soft overhead illumination from the circular recessed oculus */}
          <spotLight
            position={[0, 3.45, 0.15]}
            angle={1.26}
            penumbra={0.98}
            intensity={14.5}
            distance={14}
            decay={1.45}
            color="#ecf2f8"
            castShadow
            shadow-mapSize={[2048, 2048]}
            shadow-bias={-0.00035}
            shadow-normalBias={0.02}
          />

          {/* Soft indirect oculus cove wash across ceiling perimeter and central floor */}
          <pointLight
            position={[0, 3.04, 0.2]}
            intensity={6.0}
            distance={13.5}
            decay={1.45}
            color="#dfe7f2"
          />

          {/* Balanced architectural cove bounce around the continuous 360-degree curved walls */}
          <pointLight position={[-3.6, 2.45, 1.8]} intensity={2.7} distance={10.5} decay={1.45} color="#cfd9e6" />
          <pointLight position={[3.6, 2.45, 1.8]} intensity={2.7} distance={10.5} decay={1.45} color="#cfd9e6" />
          <pointLight position={[-3.8, 2.45, -1.2]} intensity={2.6} distance={10.5} decay={1.45} color="#cbd6e3" />
          <pointLight position={[3.8, 2.45, -1.2]} intensity={2.6} distance={10.5} decay={1.45} color="#cbd6e3" />
          <pointLight position={[0, 2.35, 3.4]} intensity={3.2} distance={11} decay={1.5} color="#d4dee9" />

          {/* Subtle indirect wall-wash from the rear recessed vertical coves behind the workstation */}
          <pointLight position={[-2.2, 1.95, -4.5]} intensity={2.4} distance={8.5} decay={1.5} color="#cfdbe8" />
          <pointLight position={[0, 1.95, -4.6]} intensity={2.8} distance={8.5} decay={1.5} color="#d5e0ec" />
          <pointLight position={[2.2, 1.95, -4.5]} intensity={2.4} distance={8.5} decay={1.5} color="#cfdbe8" />

          {/* Controlled understated overhead museum light for the right-side particle brain case */}
          <spotLight
            position={[1.72, 2.65, -0.62]}
            angle={0.54}
            penumbra={0.94}
            intensity={3.8}
            distance={4.6}
            decay={1.6}
            color="#e6edf4"
          />
        </>
      )}

      {/* Procedural studio/architectural environment reflections (zero external HDRI fetch) */}
      <Environment resolution={256} frames={1}>
        {/* Overhead circular oculus softbox reflection */}
        <Lightformer
          form="ring"
          intensity={1.7}
          color="#e4ecf5"
          scale={[6.4, 6.4, 1]}
          position={[0, 6, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        {/* Subtle rear architectural wall & vertical cove bounce behind -Z */}
        <Lightformer
          form="rect"
          intensity={0.65}
          color="#9cb0c4"
          scale={[10, 3.5, 1]}
          position={[0, 2.0, -7]}
          rotation={[0, 0, 0]}
        />
        {/* Subtle frontal gallery bounce so vertical titanium surfaces catch realistic grazing sheen */}
        <Lightformer
          form="rect"
          intensity={0.52}
          color="#b8c6d6"
          scale={[12, 4.8, 1]}
          position={[0, 2.1, 7.5]}
          rotation={[0, Math.PI, 0]}
        />
        {/* Muted side architectural bounce cards */}
        <Lightformer
          form="rect"
          intensity={0.55}
          color="#96a5b8"
          scale={[8, 4, 1]}
          position={[8, 2, 0]}
          rotation={[0, -Math.PI / 2, 0]}
        />
        <Lightformer
          form="rect"
          intensity={0.55}
          color="#96a5b8"
          scale={[8, 4, 1]}
          position={[-8, 2, 0]}
          rotation={[0, Math.PI / 2, 0]}
        />
      </Environment>
    </group>
  );
}
