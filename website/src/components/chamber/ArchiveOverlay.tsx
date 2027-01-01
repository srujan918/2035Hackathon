"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import gsap from "gsap";
import { AdaptiveHumanExperience } from "./adaptive/AdaptiveHumanExperience";
import { AugmentedHumanEnvironment } from "./augmented/AugmentedHumanEnvironment";
import type { AugmentedStage } from "./augmented/augmentedScenarioData";
import {
  PORTAL_SCENARIOS,
  type ChamberPhase,
  type PortalScenarioId,
} from "./chamberTypes";
import { EDITORIAL_ENTRIES } from "./editorialEntryData";
import { EditorialScenarioEntry } from "./EditorialScenarioEntry";
import { GlobalNavigation } from "./GlobalNavigation";
import { ScenarioStandbyView } from "./ScenarioStandbyView";

interface ArchiveOverlayProps {
  phase: ChamberPhase;
  zoomVeilOpacityRef: React.RefObject<number>;
  desktopPortalElsRef: React.RefObject<Array<HTMLDivElement | null>>;
  activePortalId: PortalScenarioId | null;
  enteredScenarioId: PortalScenarioId | null;
  augmentedStage: AugmentedStage;
  onAugmentedStageChange: (next: AugmentedStage) => void;
  onAccessibleStartClick: () => void;
  onFolderHoverChange: (hoveredOrFocused: boolean) => void;
  onFolderOpenClick: () => void;
  onActivePortalChange: (id: PortalScenarioId | null) => void;
  onPortalEnter: (id: PortalScenarioId) => void;
  onReturnToPortals: () => void;
  onReturnToArchive: () => void;
  onReturnToChamber: () => void;
}

interface PortalContentLayerRefs {
  compact: HTMLDivElement | null;
  header: HTMLDivElement | null;
  rows: Array<HTMLDivElement | null>;
  buttonWrap: HTMLDivElement | null;
}

const DEFAULT_FALLBACK_RECTS: readonly {
  leftPct: number;
  topPct: number;
  widthPct: number;
  heightPct: number;
}[] = [
  { leftPct: 24, topPct: 52, widthPct: 20, heightPct: 42 },
  { leftPct: 50, topPct: 52, widthPct: 20, heightPct: 42 },
  { leftPct: 76, topPct: 52, widthPct: 20, heightPct: 42 },
];

const ENTER_START_Y = [34, 38, 40, 42, 36] as const;
const ENTER_DELAYS = [0.06, 0.11, 0.15, 0.19, 0.23] as const;
const ENTER_DURATIONS = [0.38, 0.36, 0.35, 0.35, 0.31] as const;
const EXIT_TARGET_Y = [-42, -46, -48, -50, -44] as const;
const EXIT_DELAYS = [0.0, 0.02, 0.04, 0.06, 0.08] as const;

function createEmptyLayerRefs(): PortalContentLayerRefs {
  return {
    compact: null,
    header: null,
    rows: [null, null, null],
    buttonWrap: null,
  };
}

/**
 * Coordinates the monitor-to-archive transition veil, accessible idle START control,
 * Stage 4 `Open the archive` action, preserved return navigation, the interactive
 * click-to-preview portal overlay synchronized frame-accurately with 3D panels,
 * continuous vertical content transitions, and reality entry view.
 */
export function ArchiveOverlay({
  phase,
  zoomVeilOpacityRef,
  desktopPortalElsRef,
  activePortalId,
  enteredScenarioId,
  augmentedStage,
  onAugmentedStageChange,
  onAccessibleStartClick,
  onFolderHoverChange,
  onFolderOpenClick,
  onActivePortalChange,
  onPortalEnter,
  onReturnToPortals,
  onReturnToArchive,
  onReturnToChamber,
}: ArchiveOverlayProps) {
  const veilRef = useRef<HTMLDivElement>(null);
  const folderActionRef = useRef<HTMLDivElement>(null);
  const panelsUIRef = useRef<HTMLDivElement>(null);
  const realityViewRef = useRef<HTMLDivElement>(null);
  const [openedStandbyScenarioId, setOpenedStandbyScenarioId] =
    useState<PortalScenarioId | null>(null);

  const handleReturnToPortals = () => {
    setOpenedStandbyScenarioId(null);
    onReturnToPortals();
  };

  const handleReturnToArchive = () => {
    setOpenedStandbyScenarioId(null);
    onReturnToArchive();
  };

  const handleReturnToChamber = () => {
    setOpenedStandbyScenarioId(null);
    onReturnToChamber();
  };

  const layerRefs = useRef<PortalContentLayerRefs[]>([
    createEmptyLayerRefs(),
    createEmptyLayerRefs(),
    createEmptyLayerRefs(),
  ]);
  const portalContentTlsRef = useRef<Array<gsap.core.Timeline | null>>([
    null,
    null,
    null,
  ]);
  const initializedThreeRealitiesRef = useRef(false);

  // Initialize persistent content layers cleanly before first paint when entering `three_realities`
  useLayoutEffect(() => {
    if (phase !== "three_realities") {
      portalContentTlsRef.current.forEach((tl, idx) => {
        if (tl) {
          tl.kill();
          portalContentTlsRef.current[idx] = null;
        }
      });
      initializedThreeRealitiesRef.current = false;
      return;
    }

    if (initializedThreeRealitiesRef.current) return;
    initializedThreeRealitiesRef.current = true;

    PORTAL_SCENARIOS.forEach((panel, idx) => {
      const refs = layerRefs.current[idx];
      const isInitialActive = activePortalId === panel.id;
      const orderedItems = [
        refs.header,
        refs.rows[0],
        refs.rows[1],
        refs.rows[2],
        refs.buttonWrap,
      ];

      if (refs.compact) {
        gsap.set(refs.compact, {
          y: isInitialActive ? -28 : 0,
          opacity: isInitialActive ? 0 : 1,
        });
      }

      orderedItems.forEach((el, itemIdx) => {
        if (!el) return;
        gsap.set(el, {
          y: isInitialActive ? 0 : ENTER_START_Y[itemIdx],
          opacity: isInitialActive ? 1 : 0,
        });
      });
    });
  }, [phase, activePortalId]);

  // Continuous interruptible vertical content transition across all three persistent portals
  useEffect(() => {
    if (phase !== "three_realities") return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    PORTAL_SCENARIOS.forEach((panel, idx) => {
      const existingTl = portalContentTlsRef.current[idx];
      if (existingTl) {
        existingTl.kill();
        portalContentTlsRef.current[idx] = null;
      }

      const refs = layerRefs.current[idx];
      const isActive = activePortalId === panel.id;
      const orderedItems = [
        refs.header,
        refs.rows[0],
        refs.rows[1],
        refs.rows[2],
        refs.buttonWrap,
      ];

      if (prefersReducedMotion) {
        if (refs.compact) {
          gsap.set(refs.compact, {
            y: 0,
            opacity: isActive ? 0 : 1,
          });
        }
        orderedItems.forEach((el) => {
          if (!el) return;
          gsap.set(el, {
            y: 0,
            opacity: isActive ? 1 : 0,
          });
        });
        return;
      }

      const tl = gsap.timeline();
      portalContentTlsRef.current[idx] = tl;

      if (isActive) {
        // Move compact title upward and out from its current visual position
        if (refs.compact) {
          const compactOpacity = Number(gsap.getProperty(refs.compact, "opacity"));
          if (compactOpacity > 0.01) {
            tl.to(
              refs.compact,
              {
                y: -34,
                opacity: 0,
                duration: 0.22,
                ease: "power2.inOut",
              },
              0
            );
          }
        }

        // Bring title+description, staggered dimension rows, and centered button up from below
        // (retargeting directly from current live visual position if interrupted mid-exit)
        orderedItems.forEach((el, itemIdx) => {
          if (!el) return;
          const liveOpacity = Number(gsap.getProperty(el, "opacity"));
          const liveY = Number(gsap.getProperty(el, "y"));

          if (liveOpacity <= 0.02) {
            gsap.set(el, { y: ENTER_START_Y[itemIdx], opacity: 0 });
          } else if (liveY < -8) {
            // Interrupted while moving upward out: preserve current position and bring smoothly to rest
            gsap.set(el, { y: liveY });
          }

          tl.to(
            el,
            {
              y: 0,
              opacity: 1,
              duration: ENTER_DURATIONS[itemIdx],
              ease: "power2.inOut",
            },
            liveOpacity > 0.02 ? 0.02 * itemIdx : ENTER_DELAYS[itemIdx]
          );
        });
      } else {
        // Outgoing active content moves upward and out continuously without abrupt unmount
        orderedItems.forEach((el, itemIdx) => {
          if (!el) return;
          const liveOpacity = Number(gsap.getProperty(el, "opacity"));
          if (liveOpacity > 0.01) {
            tl.to(
              el,
              {
                y: EXIT_TARGET_Y[itemIdx],
                opacity: 0,
                duration: 0.24,
                ease: "power2.inOut",
              },
              EXIT_DELAYS[itemIdx]
            );
          } else {
            gsap.set(el, { y: ENTER_START_Y[itemIdx], opacity: 0 });
          }
        });

        // Compact short/full label rises smoothly into its centered side or equal resting position
        if (refs.compact) {
          const compactOpacity = Number(gsap.getProperty(refs.compact, "opacity"));
          if (compactOpacity <= 0.02) {
            gsap.set(refs.compact, { y: 24, opacity: 0 });
            tl.to(
              refs.compact,
              {
                y: 0,
                opacity: 1,
                duration: 0.30,
                ease: "power2.inOut",
              },
              0.18
            );
          } else {
            tl.to(
              refs.compact,
              {
                y: 0,
                opacity: 1,
                duration: 0.32,
                ease: "power2.inOut",
              },
              0
            );
          }
        }
      }
    });

    const tls = portalContentTlsRef.current;
    return () => {
      tls.forEach((tl, idx) => {
        if (tl) {
          tl.kill();
          tls[idx] = null;
        }
      });
    };
  }, [phase, activePortalId]);

  // Seamless zoom-into-monitor veil sync
  useEffect(() => {
    let rafId = 0;
    const syncVeil = () => {
      const el = veilRef.current;
      if (el) {
        el.style.opacity = zoomVeilOpacityRef.current.toFixed(3);
      }
      if (phase === "zooming_in") {
        rafId = requestAnimationFrame(syncVeil);
      }
    };

    if (phase === "zooming_in") {
      rafId = requestAnimationFrame(syncVeil);
    } else if (veilRef.current) {
      if (phase === "archive_folder") {
        const prefersReducedMotion =
          typeof window !== "undefined" &&
          window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const el = veilRef.current;
        el.style.opacity = "1";
        const ctx = gsap.context(() => {
          gsap.to(el, {
            opacity: 0,
            duration: prefersReducedMotion ? 0.25 : 0.42,
            ease: "power2.out",
          });
        });
        return () => ctx.revert();
      } else {
        veilRef.current.style.opacity = "0";
      }
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [phase, zoomVeilOpacityRef]);

  // Stage 4 heading & Open button entrance
  useEffect(() => {
    const el = folderActionRef.current;
    if (!el || phase !== "archive_folder") return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      el.style.opacity = "1";
      el.style.transform = "translateY(0)";
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.45, delay: 0.1, ease: "power2.out" }
      );
    });
    return () => ctx.revert();
  }, [phase]);

  // Stage 6 portal screen fade-in
  useEffect(() => {
    const el = panelsUIRef.current;
    if (!el || phase !== "three_realities") return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      el.style.opacity = "1";
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { opacity: 0 },
        { opacity: 1, duration: 0.36, ease: "power2.out" }
      );
    });
    return () => ctx.revert();
  }, [phase]);

  // Reality entry view entrance
  useEffect(() => {
    const el = realityViewRef.current;
    if (!el || phase !== "reality_view") return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      el.style.opacity = "1";
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { opacity: 0, y: 8 },
        { opacity: 1, y: 0, duration: 0.4, ease: "power2.out" }
      );
    });
    return () => ctx.revert();
  }, [phase]);

  const showArchiveNav =
    phase === "archive_folder" ||
    phase === "opening_folder" ||
    phase === "three_realities" ||
    phase === "closing_folder" ||
    phase === "reality_view";

  const isTransitionBusy = phase === "opening_folder" || phase === "closing_folder";
  const enteredScenario =
    PORTAL_SCENARIOS.find((s) => s.id === enteredScenarioId) ?? null;

  const hasSelection = activePortalId !== null;
  const isRealityView = phase === "reality_view";

  return (
    <>
      {/* Accessible keyboard trigger for the idle 3D monitor START prompt */}
      {phase === "idle" && (
        <button
          type="button"
          onClick={onAccessibleStartClick}
          className="sr-only whitespace-nowrap focus:not-sr-only focus:fixed focus:bottom-6 focus:left-1/2 focus:z-30 focus:min-h-11 focus:-translate-x-1/2 focus:border focus:border-rule-strong focus:bg-panel focus:px-5 focus:py-2 focus:font-sans focus:text-sm focus:font-medium focus:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-focus"
        >
          Start Human Futures Archive
        </button>
      )}

      {/* Stage 3 -> Stage 4 seamless deep obsidian match-veil */}
      <div
        ref={veilRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-10 bg-void"
        style={{ opacity: 0 }}
      />

      {/* Floating top navigation for 3D Archive and Stage 6 Portal screens */}
      {showArchiveNav && !isRealityView && (
        <GlobalNavigation
          phase={phase}
          enteredScenarioId={enteredScenarioId}
          isTransitionBusy={isTransitionBusy}
          onReturnToChamber={onReturnToChamber}
          onReturnToArchive={onReturnToArchive}
          onReturnToPortals={onReturnToPortals}
        />
      )}

      {/* Stage 4: Archive Heading & Accessible `Open the archive` Button */}
      {phase === "archive_folder" && (
        <div
          ref={folderActionRef}
          className="pointer-events-none fixed inset-x-0 bottom-[5%] z-20 flex flex-col items-center px-4 text-center sm:bottom-[6%]"
        >
          <h1 className="text-balance font-condensed text-2xl font-medium tracking-[0.02em] text-ink sm:text-[28px]">
            Human Futures Archive
          </h1>
          <p className="mt-1.5 font-sans text-sm font-normal text-ink-secondary">
            Three futures, 2035
          </p>
          <div
            className="pointer-events-auto mt-4"
            onMouseEnter={() => onFolderHoverChange(true)}
            onMouseLeave={() => onFolderHoverChange(false)}
            onFocus={() => onFolderHoverChange(true)}
            onBlur={() => onFolderHoverChange(false)}
          >
            <Button
              label="Open the archive"
              variant="primary"
              size="lg"
              onClick={onFolderOpenClick}
            />
          </div>
        </div>
      )}

      {/* Stage 6: Interactive Click-to-Preview Three-Future Portal Screen */}
      {phase === "three_realities" && (
        <div
          ref={panelsUIRef}
          className="pointer-events-none fixed inset-0 z-20 overflow-y-auto overflow-x-clip"
        >
          {/* Desktop 3D-synchronized stage */}
          <div className="relative hidden h-[100svh] w-full flex-col md:flex">
            <header className="relative z-10 flex w-full shrink-0 justify-center px-6 pt-16 lg:pt-12">
              <h1 className="text-balance font-condensed text-[28px] font-medium tracking-[0.01em] text-ink lg:text-[32px]">
                Choose your 2035
              </h1>
            </header>

            <div className="relative flex-1 w-full">
              {PORTAL_SCENARIOS.map((panel, idx) => {
                const isActive = activePortalId === panel.id;
                const isInactiveSide = hasSelection && !isActive;
                const initialRect = DEFAULT_FALLBACK_RECTS[idx];

                return (
                  <div
                    key={panel.id}
                    ref={(el) => {
                      desktopPortalElsRef.current[idx] = el;
                    }}
                    tabIndex={0}
                    role="group"
                    aria-label={panel.title}
                    style={{
                      left: `${initialRect.leftPct}%`,
                      top: `${initialRect.topPct}%`,
                      width: `${initialRect.widthPct}%`,
                      height: `${initialRect.heightPct}%`,
                      zIndex: isActive ? 20 : isInactiveSide ? 5 : 10,
                    }}
                    className={`pointer-events-auto fixed flex -translate-x-1/2 -translate-y-1/2 touch-manipulation flex-col overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-focus ${
                      isActive ? "cursor-default" : "cursor-pointer"
                    }`}
                    onClick={() => {
                      if (activePortalId !== panel.id) {
                        onActivePortalChange(panel.id);
                      }
                    }}
                    onKeyDown={(e) => {
                      if (
                        e.target === e.currentTarget &&
                        (e.key === "Enter" || e.key === " ")
                      ) {
                        e.preventDefault();
                        if (activePortalId !== panel.id) {
                          onActivePortalChange(panel.id);
                        } else {
                          onPortalEnter(panel.id);
                        }
                      }
                    }}
                  >
                    {/* Persistent Compact Title Layer (equal or side state — slides cleanly out/in) */}
                    <div
                      ref={(el) => {
                        layerRefs.current[idx].compact = el;
                      }}
                      aria-hidden={isActive}
                      className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden px-3 py-4 text-center"
                    >
                      <div className="flex flex-col items-center justify-center gap-2.5">
                        <div
                          className={`h-0.5 shrink-0 ${isInactiveSide ? "w-5" : "w-8"}`}
                          style={{ backgroundColor: panel.accentHex }}
                        />
                        <h2
                          className={`font-condensed font-medium tracking-[0.01em] text-ink ${
                            isInactiveSide
                              ? "whitespace-nowrap text-lg lg:text-xl"
                              : "text-2xl lg:text-[26px]"
                          }`}
                        >
                          {isInactiveSide ? panel.shortTitle : panel.title}
                        </h2>
                      </div>
                    </div>

                    {/* Persistent Active Detail Layer (always mounted; staggered vertical motion clipped cleanly inside portal) */}
                    <div
                      aria-hidden={!isActive}
                      className={`absolute inset-0 flex items-center justify-center overflow-hidden px-6 py-5 lg:px-10 lg:py-7 ${
                        isActive ? "pointer-events-auto" : "pointer-events-none"
                      }`}
                    >
                      <div className="mx-auto flex w-[min(40vw,520px)] shrink-0 flex-col text-left">
                        <div
                          ref={(el) => {
                            layerRefs.current[idx].header = el;
                          }}
                          className="will-change-transform"
                        >
                          <div
                            className="mb-2.5 h-0.5 w-8 shrink-0"
                            style={{ backgroundColor: panel.accentHex }}
                          />
                          <h2 className="text-balance font-condensed text-[30px] font-semibold leading-[1.12] tracking-[0.01em] text-ink lg:text-[32px] xl:text-[34px]">
                            {panel.title}
                          </h2>
                          <p className="mt-2 font-body text-[16px] font-normal leading-[1.45] text-ink-secondary xl:text-[18px]">
                            {panel.description}
                          </p>
                        </div>

                        <dl className="mt-5 grid grid-cols-1 gap-2.5 lg:mt-6 lg:gap-3">
                          {panel.dimensions.map((row, rowIdx) => (
                            <div
                              key={row.label}
                              ref={(el) => {
                                layerRefs.current[idx].rows[rowIdx] = el;
                              }}
                              className="grid grid-cols-[106px_1fr] items-baseline gap-4 will-change-transform lg:grid-cols-[118px_1fr]"
                            >
                              <dt
                                className="font-body text-[14px] font-semibold leading-[1.4] xl:text-[15px]"
                                style={{ color: panel.accentHex }}
                              >
                                {row.label}
                              </dt>
                              <dd className="font-body text-[15px] font-normal leading-[1.45] text-ink xl:text-[16px]">
                                {row.text}
                              </dd>
                            </div>
                          ))}
                        </dl>

                        <div
                          ref={(el) => {
                            layerRefs.current[idx].buttonWrap = el;
                          }}
                          className="mt-6 flex justify-center will-change-transform lg:mt-7"
                        >
                          <Button
                            label="Enter this future"
                            variant="primary"
                            size="lg"
                            tabIndex={isActive ? 0 : -1}
                            onClick={(e) => {
                              e.stopPropagation();
                              onPortalEnter(panel.id);
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Mobile responsive vertical portal stack (`svh` height, zero horizontal scroll) */}
          <div className="pointer-events-auto flex min-h-[100svh] flex-col justify-start bg-void px-5 pt-18 pb-8 md:hidden">
            <h1 className="mx-auto mb-5 w-full max-w-md text-balance font-condensed text-2xl font-medium tracking-[0.01em] text-ink">
              Choose your 2035
            </h1>

            <div className="mx-auto flex w-full max-w-md flex-col gap-3.5">
              {PORTAL_SCENARIOS.map((panel) => {
                const isActive = activePortalId === panel.id;
                const isInactiveSide = hasSelection && !isActive;

                return (
                  <div
                    key={panel.id}
                    tabIndex={0}
                    role="group"
                    aria-label={panel.title}
                    className={`flex flex-col items-start touch-manipulation transition-[opacity,background-color,border-color,padding] duration-[460ms] ease-chamber motion-reduce:transition-none focus:outline-none focus-visible:ring-2 focus-visible:ring-focus ${
                      isActive ? "cursor-default" : "cursor-pointer"
                    } ${
                      isInactiveSide
                        ? "bg-obsidian/85 px-4 py-3.5 opacity-75"
                        : isActive
                          ? "bg-elevated/95 px-5 py-6 opacity-100"
                          : "bg-panel/90 px-5 py-5 opacity-100"
                    }`}
                    style={{
                      borderTop: isActive ? "1px solid var(--color-rule-strong)" : "1px solid var(--color-rule)",
                      borderRight: isActive ? "1px solid var(--color-rule-strong)" : "1px solid var(--color-rule)",
                      borderBottom: isActive ? "1px solid var(--color-rule-strong)" : "1px solid var(--color-rule)",
                      borderLeftWidth: "2px",
                      borderLeftStyle: "solid",
                      borderLeftColor: panel.accentHex,
                    }}
                    onClick={() => {
                      if (activePortalId !== panel.id) {
                        onActivePortalChange(panel.id);
                      }
                    }}
                    onKeyDown={(e) => {
                      if (
                        e.target === e.currentTarget &&
                        (e.key === "Enter" || e.key === " ")
                      ) {
                        e.preventDefault();
                        if (activePortalId !== panel.id) {
                          onActivePortalChange(panel.id);
                        } else {
                          onPortalEnter(panel.id);
                        }
                      }
                    }}
                  >
                    {/* Mobile compact label when collapsed */}
                    {!isActive && (
                      <h2 className="font-condensed text-lg font-medium tracking-[0.01em] text-ink sm:text-xl">
                        {isInactiveSide ? panel.shortTitle : panel.title}
                      </h2>
                    )}

                    {/* Smooth grid-row expansion keeping inner composition vertically animated */}
                    <div
                      aria-hidden={!isActive}
                      className={`grid w-full transition-[grid-template-rows,opacity,transform] duration-[460ms] ease-chamber motion-reduce:transition-none ${
                        isActive
                          ? "grid-rows-[1fr] translate-y-0 opacity-100"
                          : "grid-rows-[0fr] translate-y-2 opacity-0 pointer-events-none"
                      }`}
                    >
                      <div className="overflow-hidden">
                        <div className="flex w-full flex-col text-left">
                          <div
                            className="mb-2 h-0.5 w-7 shrink-0"
                            style={{ backgroundColor: panel.accentHex }}
                          />
                          <h2 className="font-condensed text-[26px] font-semibold leading-[1.14] tracking-[0.01em] text-ink sm:text-[30px]">
                            {panel.title}
                          </h2>
                          <p className="mt-1.5 font-body text-[15px] font-normal leading-[1.45] text-ink-secondary sm:text-[16px]">
                            {panel.description}
                          </p>

                          <dl className="mt-4 grid grid-cols-1 gap-2.5">
                            {panel.dimensions.map((row) => (
                              <div
                                key={row.label}
                                className="grid grid-cols-[92px_1fr] items-baseline gap-3"
                              >
                                <dt
                                  className="font-body text-[14px] font-semibold leading-[1.4]"
                                  style={{ color: panel.accentHex }}
                                >
                                  {row.label}
                                </dt>
                                <dd className="font-body text-[15px] font-normal leading-[1.4] text-ink">
                                  {row.text}
                                </dd>
                              </div>
                            ))}
                          </dl>

                          <div className="mt-6 flex w-full justify-center">
                            <Button
                              label="Enter this future"
                              variant="primary"
                              size="lg"
                              tabIndex={isActive ? 0 : -1}
                              onClick={(e) => {
                                e.stopPropagation();
                                onPortalEnter(panel.id);
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Unified non-overlapping Flex Viewport Shell for Interactive Reality Environments */}
      {isRealityView && enteredScenario && (
        <div
          className={
            enteredScenarioId === "augmented" && augmentedStage !== "intro"
              ? "chamber-wing-backdrop fixed inset-0 z-20 flex flex-col"
              : "fixed inset-0 z-20 flex flex-col bg-void"
          }
        >
          <GlobalNavigation
            phase={phase}
            enteredScenarioId={enteredScenarioId}
            isTransitionBusy={isTransitionBusy}
            onReturnToChamber={handleReturnToChamber}
            onReturnToArchive={handleReturnToArchive}
            onReturnToPortals={handleReturnToPortals}
          />

          <div className="min-h-0 flex-1 overflow-hidden">
            {enteredScenarioId === "augmented" ? (
              augmentedStage === "intro" ? (
                <EditorialScenarioEntry
                  entry={EDITORIAL_ENTRIES.augmented}
                  onEnter={() => onAugmentedStageChange("memory")}
                  onReturnToPortals={handleReturnToPortals}
                />
              ) : (
                <AugmentedHumanEnvironment
                  stage={augmentedStage}
                  onStageChange={onAugmentedStageChange}
                  onReturnToPortals={handleReturnToPortals}
                />
              )
            ) : enteredScenario.id === "adaptive" ? (
              openedStandbyScenarioId === "adaptive" ? (
                <AdaptiveHumanExperience
                  onReturnToEntry={() => setOpenedStandbyScenarioId(null)}
                  onReturnToPortals={handleReturnToPortals}
                />
              ) : (
                <EditorialScenarioEntry
                  entry={EDITORIAL_ENTRIES.adaptive}
                  onEnter={() => setOpenedStandbyScenarioId("adaptive")}
                  onReturnToPortals={handleReturnToPortals}
                />
              )
            ) : openedStandbyScenarioId === "dependent" ? (
              <ScenarioStandbyView
                scenario={enteredScenario}
                containerRef={realityViewRef}
                onReturnToPortals={handleReturnToPortals}
              />
            ) : (
              <EditorialScenarioEntry
                entry={EDITORIAL_ENTRIES.dependent}
                onEnter={() => setOpenedStandbyScenarioId("dependent")}
                onReturnToPortals={handleReturnToPortals}
              />
            )}
          </div>
        </div>
      )}
    </>
  );
}
