"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

export interface WakingCameraOffset {
  x: number;
  y: number;
  z: number;
  pitch: number;
  roll: number;
}

interface WakingSequenceProps {
  sceneReady: boolean;
  cameraOffsetRef: React.RefObject<WakingCameraOffset>;
  onComplete: () => void;
}

/**
 * First-person human waking-up overlay sequence:
 * 1. Holds complete darkness until the 3D scene has loaded & rendered behind it.
 * 2. First eye opening: elliptical soft-feathered eyelid aperture reveals center first.
 * 3. Organic depth-of-focus blur: peripheral softness with clearer center gradually sharpens.
 * 4. One brief natural human blink (close -> beat -> smooth reopen).
 * 5. Final focus lock & subtle seated head-settling motion into stable viewpoint.
 *
 * Animates DOM CSS variables & the camera offset ref directly via GSAP (zero React
 * re-renders per frame) and respects prefers-reduced-motion.
 */
export function WakingSequence({
  sceneReady,
  cameraOffsetRef,
  onComplete,
}: WakingSequenceProps) {
  const [dismissed, setDismissed] = useState(false);
  const eyelidRef = useRef<HTMLDivElement>(null);
  const blurCenterRef = useRef<HTMLDivElement>(null);
  const blurPeripheralRef = useRef<HTMLDivElement>(null);
  const hasCompletedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    if (!sceneReady || hasCompletedRef.current) return;

    const eyelidEl = eyelidRef.current;
    const blurCenterEl = blurCenterRef.current;
    const blurPeripheralEl = blurPeripheralRef.current;
    if (!eyelidEl || !blurCenterEl || !blurPeripheralEl) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const finishSequence = () => {
      if (hasCompletedRef.current) return;
      hasCompletedRef.current = true;
      const offset = cameraOffsetRef.current;
      offset.x = 0;
      offset.y = 0;
      offset.z = 0;
      offset.pitch = 0;
      offset.roll = 0;
      setDismissed(true);
      onCompleteRef.current();
    };

    if (prefersReducedMotion) {
      const offset = cameraOffsetRef.current;
      offset.x = 0;
      offset.y = 0;
      offset.z = 0;
      offset.pitch = 0;
      offset.roll = 0;
      blurCenterEl.style.opacity = "0";
      blurPeripheralEl.style.opacity = "0";

      const ctx = gsap.context(() => {
        gsap.to(eyelidEl, {
          opacity: 0,
          duration: 0.3,
          ease: "power1.out",
          onComplete: finishSequence,
        });
      });

      return () => ctx.revert();
    }

    // Initial closed-eye state & slightly rested waking head posture
    const state = {
      eyeRx: 54,
      eyeRy: 0,
      centerVeil: 1,
      midVeil: 1,
      outerVeil: 1,
      centerBlurPx: 11,
      centerBlurOpacity: 1,
      peripheralBlurOpacity: 0.92,
    };

    const offsetState = cameraOffsetRef.current;
    offsetState.x = -0.015;
    offsetState.y = -0.032;
    offsetState.z = 0.025;
    offsetState.pitch = -0.052;
    offsetState.roll = 0.012;

    const applyVisualState = () => {
      eyelidEl.style.background = `radial-gradient(
        ellipse ${state.eyeRx.toFixed(1)}% ${state.eyeRy.toFixed(1)}% at 50% 50%,
        rgba(0, 0, 0, ${state.centerVeil.toFixed(3)}) 0%,
        rgba(0, 0, 0, ${state.midVeil.toFixed(3)}) 52%,
        rgba(0, 0, 0, ${Math.min(1, state.midVeil * 0.45 + 0.55).toFixed(3)}) 78%,
        rgba(0, 0, 0, ${state.outerVeil.toFixed(3)}) 98%
      )`;

      const blurStr = `blur(${state.centerBlurPx.toFixed(2)}px)`;
      blurCenterEl.style.backdropFilter = blurStr;
      (blurCenterEl.style as CSSStyleDeclaration & { webkitBackdropFilter?: string }).webkitBackdropFilter = blurStr;
      blurCenterEl.style.opacity = state.centerBlurOpacity.toFixed(3);
      blurPeripheralEl.style.opacity = state.peripheralBlurOpacity.toFixed(3);
    };

    applyVisualState();

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onUpdate: applyVisualState,
        onComplete: finishSequence,
      });

      // Phase 1: Quiet beat in total darkness once 3D scene has rendered (0.35s)
      tl.to({}, { duration: 0.35 });

      // Phase 2: First eye opening — soft central almond aperture gradually parts (~2.0s)
      tl.to(
        state,
        {
          eyeRx: 78,
          eyeRy: 26,
          centerVeil: 0.14,
          midVeil: 0.58,
          duration: 1.05,
          ease: "power2.out",
        },
        0.35
      );
      tl.to(
        state,
        {
          eyeRx: 108,
          eyeRy: 58,
          centerVeil: 0,
          midVeil: 0.16,
          centerBlurPx: 4.0,
          peripheralBlurOpacity: 0.65,
          duration: 1.05,
          ease: "sine.inOut",
        },
        1.30
      );

      // Gentle initial upward head awareness during first opening
      tl.to(
        offsetState,
        {
          y: -0.014,
          z: 0.01,
          pitch: -0.022,
          roll: 0.005,
          duration: 1.9,
          ease: "sine.inOut",
        },
        0.45
      );

      // Phase 3: Natural observation beat (~0.65s) before blink
      tl.to({}, { duration: 0.65 });

      // Phase 4: One natural human blink (close 0.15s -> brief beat 0.07s -> reopen 0.28s)
      const blinkStart = 3.0;
      tl.to(
        state,
        {
          eyeRx: 64,
          eyeRy: 0,
          centerVeil: 1,
          midVeil: 1,
          duration: 0.15,
          ease: "power2.in",
        },
        blinkStart
      );
      tl.to(
        offsetState,
        {
          pitch: -0.028,
          duration: 0.15,
          ease: "power2.in",
        },
        blinkStart
      );

      // Smooth natural reopen into full unobstructed clear focus
      const reopenStart = blinkStart + 0.22;
      tl.to(
        state,
        {
          eyeRx: 155,
          eyeRy: 145,
          centerVeil: 0,
          midVeil: 0,
          outerVeil: 0,
          duration: 0.34,
          ease: "power2.out",
        },
        reopenStart
      );

      // Phase 5: Final focus sharpening & seated head-settling stabilization (~0.95s)
      tl.to(
        state,
        {
          centerBlurPx: 0,
          centerBlurOpacity: 0,
          peripheralBlurOpacity: 0,
          duration: 0.9,
          ease: "power2.out",
        },
        reopenStart + 0.06
      );
      tl.to(
        offsetState,
        {
          x: 0,
          y: 0,
          z: 0,
          pitch: 0,
          roll: 0,
          duration: 0.95,
          ease: "power2.out",
        },
        reopenStart
      );
    });

    return () => {
      ctx.revert();
    };
  }, [sceneReady, cameraOffsetRef]);

  if (dismissed) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-20 overflow-hidden"
    >
      {/* Full-screen central subtle focus blur layer */}
      <div
        ref={blurCenterRef}
        className="absolute inset-0 will-change-[opacity,backdrop-filter]"
        style={{
          backdropFilter: "blur(11px)",
          WebkitBackdropFilter: "blur(11px)",
        }}
      />

      {/* Peripheral soft-focus layer keeping center clearer while edges settle */}
      <div
        ref={blurPeripheralRef}
        className="absolute inset-0 will-change-[opacity]"
        style={{
          backdropFilter: "blur(18px)",
          WebkitBackdropFilter: "blur(18px)",
          maskImage:
            "radial-gradient(ellipse 52% 48% at 50% 50%, rgba(0,0,0,0) 18%, rgba(0,0,0,1) 82%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 52% 48% at 50% 50%, rgba(0,0,0,0) 18%, rgba(0,0,0,1) 82%)",
        }}
      />

      {/* Organic curved eyelid darkness aperture (starts 100% solid #000000) */}
      <div
        ref={eyelidRef}
        className="absolute inset-0 will-change-[opacity]"
        style={{ background: "#000000" }}
      />
    </div>
  );
}

