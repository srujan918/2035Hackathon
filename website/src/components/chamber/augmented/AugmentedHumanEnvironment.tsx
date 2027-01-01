"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { Divider } from "@astryxdesign/core/Divider";
import { StatusDot } from "@astryxdesign/core/StatusDot";
import gsap from "gsap";
import {
  AUGMENTED_PREMISE,
  type AugmentedStage,
} from "./augmentedScenarioData";
import {
  MemoryRecallExperience,
  type MemoryResult,
} from "./MemoryRecallExperience";
import {
  PerceptionObservationExperience,
  type PerceptionResult,
} from "./PerceptionObservationExperience";
import {
  ReasoningJudgmentExperience,
  type ReasoningResult,
} from "./ReasoningJudgmentExperience";
import { ScenarioReflection } from "./ScenarioReflection";

interface AugmentedHumanEnvironmentProps {
  stage: AugmentedStage;
  onStageChange: (next: AugmentedStage) => void;
  onReturnToPortals: () => void;
}

const STAGE_SEQUENCE: readonly { id: AugmentedStage; label: string }[] = [
  { id: "memory", label: "Memory" },
  { id: "reasoning", label: "Reasoning" },
  { id: "perception", label: "Perception" },
  { id: "reflection", label: "Reflection" },
];

/**
 * Orchestrates the complete interactive Augmented Human environment:
 * Intro premise -> Memory (Independent Recall) -> Reasoning (Human Judgment) ->
 * Perception (Human Observation) -> Decision Reflection -> Return to three futures.
 */
export function AugmentedHumanEnvironment({
  stage,
  onStageChange,
  onReturnToPortals,
}: AugmentedHumanEnvironmentProps) {
  const scrollContainerRef = useRef<HTMLElement>(null);
  const stagePanelRef = useRef<HTMLDivElement>(null);
  const [memoryResult, setMemoryResult] = useState<MemoryResult | null>(null);
  const [reasoningResult, setReasoningResult] =
    useState<ReasoningResult | null>(null);
  const [perceptionResult, setPerceptionResult] =
    useState<PerceptionResult | null>(null);
  const [attemptKey, setAttemptKey] = useState(0);

  // Subtle vertical entrance on stage transitions + reset scroll cleanly to top below nav
  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }

    const el = stagePanelRef.current;
    if (!el) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      gsap.set(el, { y: 0, opacity: 1 });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { y: 14, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.42, ease: "power2.out" }
      );
    });
    return () => ctx.revert();
  }, [stage]);

  const handleRestart = () => {
    setMemoryResult(null);
    setReasoningResult(null);
    setPerceptionResult(null);
    setAttemptKey((k) => k + 1);
    onStageChange("intro");
  };

  return (
    <section
      ref={scrollContainerRef}
      aria-label="The Augmented Human interactive environment"
      className="pointer-events-auto flex h-full w-full flex-col overflow-y-auto overflow-x-clip px-5 py-5 sm:px-8 sm:py-6"
    >
      <div className="mx-auto my-auto w-full max-w-4xl">
        {/* Quiet stage progression header once inside exploration */}
        {stage !== "intro" && (
          <nav
            aria-label="Cognitive task progress"
            className="mb-6 flex items-center gap-0.5 overflow-x-auto border-b border-rule pb-1 sm:gap-3"
          >
            {STAGE_SEQUENCE.map((item, idx) => {
              const isCurrent = stage === item.id;
              const isCompleted =
                (item.id === "memory" && memoryResult !== null) ||
                (item.id === "reasoning" && reasoningResult !== null) ||
                (item.id === "perception" && perceptionResult !== null);

              const canJump =
                isCurrent ||
                isCompleted ||
                (item.id === "reasoning" && memoryResult !== null) ||
                (item.id === "perception" && reasoningResult !== null) ||
                (item.id === "reflection" && perceptionResult !== null);

              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={!canJump}
                  aria-current={isCurrent ? "step" : undefined}
                  onClick={() => canJump && onStageChange(item.id)}
                  className={`min-h-11 whitespace-nowrap touch-manipulation border-b-2 px-1.5 font-sans text-[13px] font-medium transition-[color,border-color] duration-150 ease-chamber focus:outline-none focus-visible:ring-2 focus-visible:ring-focus sm:px-2.5 sm:text-sm ${
                    isCurrent
                      ? "border-augmented text-ink"
                      : canJump
                        ? "cursor-pointer border-transparent text-ink-secondary hover:text-ink"
                        : "cursor-default border-transparent text-ink-muted"
                  }`}
                >
                  {idx + 1}. {item.label}
                </button>
              );
            })}
          </nav>
        )}

        <div ref={stagePanelRef} key={`${stage}-${attemptKey}`}>
          {stage === "intro" && (
            <div className="max-w-3xl space-y-6 py-2">
              <div className="flex items-center gap-2.5">
                <StatusDot
                  variant="success"
                  label="Active cognitive environment"
                />
                <span className="font-body text-[13px] font-medium text-ink-secondary">
                  Three empirical exercises
                </span>
              </div>

              <div className="space-y-3">
                <div className="h-0.5 w-10 bg-augmented" />
                <h1 className="text-balance font-condensed text-[36px] font-semibold leading-[1.06] tracking-[0.01em] text-ink sm:text-[46px]">
                  {AUGMENTED_PREMISE.title}
                </h1>
                <p className="max-w-2xl font-body text-lg leading-relaxed text-ink sm:text-xl">
                  {AUGMENTED_PREMISE.premise}
                </p>
              </div>

              <Divider variant="strong" />

              <p className="max-w-2xl font-body text-sm leading-relaxed text-ink-secondary sm:text-base">
                {AUGMENTED_PREMISE.context}
              </p>

              <div className="grid grid-cols-1 gap-4 border-y border-rule py-4 sm:grid-cols-3 sm:gap-6">
                <div>
                  <div className="font-body text-xs font-semibold tabular-nums text-augmented">
                    01 · Memory
                  </div>
                  <div className="mt-1 font-body text-sm text-ink-secondary">
                    Attempt unaided recall before consulting Socratic hints.
                  </div>
                </div>
                <div>
                  <div className="font-body text-xs font-semibold tabular-nums text-augmented">
                    02 · Reasoning
                  </div>
                  <div className="mt-1 font-body text-sm text-ink-secondary">
                    Form a judgment before weighing efficiency bias and trade-offs.
                  </div>
                </div>
                <div>
                  <div className="font-body text-xs font-semibold tabular-nums text-augmented">
                    03 · Perception
                  </div>
                  <div className="mt-1 font-body text-sm text-ink-secondary">
                    Inspect primary anomalies before testing visual AI alerts.
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button
                  label="Begin Memory task"
                  variant="primary"
                  size="lg"
                  onClick={() => onStageChange("memory")}
                />
                <Button
                  label="Return to three futures"
                  variant="secondary"
                  size="lg"
                  onClick={onReturnToPortals}
                />
              </div>
            </div>
          )}

          {stage === "memory" && (
            <MemoryRecallExperience
              onComplete={(res) => {
                setMemoryResult(res);
                onStageChange("reasoning");
              }}
            />
          )}

          {stage === "reasoning" && (
            <ReasoningJudgmentExperience
              onComplete={(res) => {
                setReasoningResult(res);
                onStageChange("perception");
              }}
            />
          )}

          {stage === "perception" && (
            <PerceptionObservationExperience
              onComplete={(res) => {
                setPerceptionResult(res);
                onStageChange("reflection");
              }}
            />
          )}

          {stage === "reflection" && (
            <ScenarioReflection
              memoryResult={memoryResult}
              reasoningResult={reasoningResult}
              perceptionResult={perceptionResult}
              onRestart={handleRestart}
              onReturnToPortals={onReturnToPortals}
            />
          )}
        </div>
      </div>
    </section>
  );
}
