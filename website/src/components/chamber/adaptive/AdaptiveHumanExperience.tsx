"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import gsap from "gsap";
import type {
  AdaptiveDimensionId,
  AdaptiveEmotionResult,
  AdaptiveMemoryResult,
  AdaptivePerceptionResult,
  AdaptiveReasoningResult,
} from "./adaptiveScenarioData";
import { AdaptiveEmotionExperience } from "./AdaptiveEmotionExperience";
import { AdaptiveMemoryExperience } from "./AdaptiveMemoryExperience";
import { AdaptivePerceptionExperience } from "./AdaptivePerceptionExperience";
import { AdaptiveReasoningExperience } from "./AdaptiveReasoningExperience";
import { AdaptiveSynthesisView } from "./AdaptiveSynthesisView";

interface AdaptiveHumanExperienceProps {
  onReturnToEntry: () => void;
  onReturnToPortals: () => void;
}

const CHAPTERS: readonly {
  id: AdaptiveDimensionId;
  chapterLabel: string;
  title: string;
  subtitle: string;
}[] = [
  {
    id: "memory",
    chapterLabel: "Chapter I · Memory",
    title: "Remembering Where to Look",
    subtitle: "Transactive routing vs. biological recall under connectivity loss",
  },
  {
    id: "emotion",
    chapterLabel: "Chapter II · Emotion",
    title: "When Validation Never Pushes Back",
    subtitle: "Effortless nocturnal relief vs. reciprocal human friction",
  },
  {
    id: "reasoning",
    chapterLabel: "Chapter III · Problem-Solving",
    title: "Speed for the Operator, Judgment for the Evaluator",
    subtitle: "Throughput gains, homogenization, and mentored practice",
  },
  {
    id: "perception",
    chapterLabel: "Chapter IV · Perception",
    title: "Two Speeds of Seeing",
    subtitle: "Provenance literacy, familiarity bias, and assistive error",
  },
  {
    id: "synthesis",
    chapterLabel: "Concluding Chapter · Synthesis",
    title: "What Remains Yours When Everything Is Assisted",
    subtitle: "Reorganized habits, evidence boundaries, and 2035 choices",
  },
];

/**
 * Long-form interactive documentary reader for The Adaptive Human.
 * Uses understated publication chapter contents and linear chapter navigation
 * instead of persistent SaaS tabs, game progression, or 3D overlays.
 */
export function AdaptiveHumanExperience({
  onReturnToEntry,
  onReturnToPortals,
}: AdaptiveHumanExperienceProps) {
  const scrollRef = useRef<HTMLElement>(null);
  const articleRef = useRef<HTMLDivElement>(null);

  const [activeDimension, setActiveDimension] =
    useState<AdaptiveDimensionId>("memory");
  const [contentsOpen, setContentsOpen] = useState(false);

  const [memoryResult, setMemoryResult] =
    useState<AdaptiveMemoryResult | null>(null);
  const [emotionResult, setEmotionResult] =
    useState<AdaptiveEmotionResult | null>(null);
  const [reasoningResult, setReasoningResult] =
    useState<AdaptiveReasoningResult | null>(null);
  const [perceptionResult, setPerceptionResult] =
    useState<AdaptivePerceptionResult | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
    const el = articleRef.current;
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
        { y: 10, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.44, ease: "power2.out" }
      );
    });
    return () => ctx.revert();
  }, [activeDimension]);

  const currentChapter =
    CHAPTERS.find((c) => c.id === activeDimension) ?? CHAPTERS[0];

  const hasRecordedChoice = (id: AdaptiveDimensionId) => {
    if (id === "memory") return memoryResult !== null;
    if (id === "emotion") return emotionResult !== null;
    if (id === "reasoning") return reasoningResult !== null;
    if (id === "perception") return perceptionResult !== null;
    return false;
  };

  const handleSelectChapter = (id: AdaptiveDimensionId) => {
    setActiveDimension(id);
    setContentsOpen(false);
  };

  return (
    <section
      ref={scrollRef}
      data-accent="adaptive"
      aria-label="The Adaptive Human documentary publication"
      className="pointer-events-auto flex h-full w-full flex-col overflow-y-auto overflow-x-clip bg-void"
    >
      {/* Understated Publication Sub-Header & Collapsible Chapter Contents */}
      <div className="sticky top-0 z-20 border-b border-rule bg-void/95 px-5 py-1.5 backdrop-blur-sm sm:px-8">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4">
          <div className="min-w-0 truncate font-body text-[13px] text-ink-secondary">
            <span className="font-medium text-ink">The Adaptive Human</span>
            <span className="mx-2 text-ink-muted" aria-hidden="true">
              /
            </span>
            <span className="text-adaptive">{currentChapter.chapterLabel}</span>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setContentsOpen((open) => !open)}
              aria-expanded={contentsOpen}
              aria-controls="adaptive-publication-contents"
              className="min-h-11 whitespace-nowrap touch-manipulation cursor-pointer px-3 font-body text-[13px] font-medium text-ink-secondary transition-colors hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-focus"
            >
              {contentsOpen ? "Close contents" : "Contents"}
            </button>
            <Button
              label="Adaptive cover"
              variant="ghost"
              size="lg"
              onClick={onReturnToEntry}
            />
          </div>
        </div>

        {contentsOpen && (
          <nav
            id="adaptive-publication-contents"
            aria-label="Publication contents"
            className="mx-auto mt-2 max-w-5xl border-t border-rule pt-4 pb-5"
          >
            <ol className="divide-y divide-rule border-b border-rule">
              {CHAPTERS.map((chap) => {
                const isCurrent = chap.id === activeDimension;
                const recorded = hasRecordedChoice(chap.id);
                return (
                  <li key={chap.id}>
                    <button
                      type="button"
                      onClick={() => handleSelectChapter(chap.id)}
                      aria-current={isCurrent ? "page" : undefined}
                      className="flex min-h-11 w-full cursor-pointer flex-col gap-1 py-3 text-left transition-colors hover:bg-obsidian/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-focus sm:flex-row sm:items-baseline sm:justify-between sm:px-3"
                    >
                      <div className="space-y-0.5">
                        <div className="font-body text-xs font-medium text-adaptive">
                          {chap.chapterLabel}
                        </div>
                        <div className="font-condensed text-lg font-medium text-ink">
                          {chap.title}
                        </div>
                        <div className="font-body text-xs text-ink-muted">
                          {chap.subtitle}
                        </div>
                      </div>
                      <span className="shrink-0 font-body text-xs text-ink-secondary">
                        {isCurrent
                          ? "Reading now"
                          : recorded
                            ? "Choice recorded"
                            : "Open chapter"}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </nav>
        )}
      </div>

      {/* Main Long-Form Publication Stage */}
      <div className="w-full flex-1 px-5 sm:px-8">
        <div ref={articleRef} key={activeDimension}>
          {activeDimension === "memory" && (
            <AdaptiveMemoryExperience
              initialResult={memoryResult}
              onComplete={(res) => {
                setMemoryResult(res);
                setActiveDimension("emotion");
              }}
            />
          )}

          {activeDimension === "emotion" && (
            <AdaptiveEmotionExperience
              initialResult={emotionResult}
              onBackToPrevious={() => setActiveDimension("memory")}
              onComplete={(res) => {
                setEmotionResult(res);
                setActiveDimension("reasoning");
              }}
            />
          )}

          {activeDimension === "reasoning" && (
            <AdaptiveReasoningExperience
              initialResult={reasoningResult}
              onBackToPrevious={() => setActiveDimension("emotion")}
              onComplete={(res) => {
                setReasoningResult(res);
                setActiveDimension("perception");
              }}
            />
          )}

          {activeDimension === "perception" && (
            <AdaptivePerceptionExperience
              initialResult={perceptionResult}
              onBackToPrevious={() => setActiveDimension("reasoning")}
              onComplete={(res) => {
                setPerceptionResult(res);
                setActiveDimension("synthesis");
              }}
            />
          )}

          {activeDimension === "synthesis" && (
            <AdaptiveSynthesisView
              memoryResult={memoryResult}
              emotionResult={emotionResult}
              reasoningResult={reasoningResult}
              perceptionResult={perceptionResult}
              onJumpToDimension={handleSelectChapter}
              onBackToPrevious={() => setActiveDimension("perception")}
              onReturnToEntry={onReturnToEntry}
              onReturnToPortals={onReturnToPortals}
            />
          )}
        </div>
      </div>
    </section>
  );
}
