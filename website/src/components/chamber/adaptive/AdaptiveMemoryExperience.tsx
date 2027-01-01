"use client";

import Image from "next/image";
import { useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { StatusDot } from "@astryxdesign/core/StatusDot";
import {
  ADAPTIVE_MEMORY_DATA,
  type AdaptiveMemoryResult,
  type AdaptiveMemoryRule,
  type MemoryAllocationMode,
} from "./adaptiveScenarioData";

interface AdaptiveMemoryExperienceProps {
  initialResult: AdaptiveMemoryResult | null;
  onComplete: (result: AdaptiveMemoryResult) => void;
}

type MemoryStep = "allocate" | "online" | "offline" | "comparison";

const DEFAULT_ALLOCATIONS: Record<AdaptiveMemoryRule["id"], MemoryAllocationMode> = {
  escalation: "hold_internal",
  headway: "index_ai",
  fareCap: "index_ai",
  depotReserve: "hold_internal",
};

/**
 * Chapter I: Memory — Transactive Routing.
 * Preserves approved chapter opening while integrating memory allocation, online
 * lookup immersion, offline recall disruption, and editorial consequences seamlessly.
 */
export function AdaptiveMemoryExperience({
  initialResult,
  onComplete,
}: AdaptiveMemoryExperienceProps) {
  const [step, setStep] = useState<MemoryStep>(
    initialResult ? "comparison" : "allocate"
  );
  const [allocations, setAllocations] = useState<
    Record<AdaptiveMemoryRule["id"], MemoryAllocationMode>
  >(initialResult?.allocations ?? DEFAULT_ALLOCATIONS);
  const [answers, setAnswers] = useState<Record<string, number>>({});

  const rules = ADAPTIVE_MEMORY_DATA.rules;
  const internalCount = rules.filter(
    (r) => allocations[r.id] === "hold_internal"
  ).length;
  const allAnswered = rules.every((r) => answers[r.id] !== undefined);

  const heldRules = rules.filter((r) => allocations[r.id] === "hold_internal");
  const offloadedRules = rules.filter((r) => allocations[r.id] === "index_ai");

  const offlineHeldCorrect = heldRules.filter(
    (r) => answers[r.id] === r.correctIndex
  ).length;
  const offlineOffloadedCorrect = offloadedRules.filter(
    (r) => answers[r.id] === r.correctIndex
  ).length;

  const setAllocation = (
    id: AdaptiveMemoryRule["id"],
    mode: MemoryAllocationMode
  ) => {
    setAllocations((prev) => ({ ...prev, [id]: mode }));
  };

  const computeTradeOffSummary = () => {
    if (internalCount === 4) {
      return "You committed every operating figure to biological recall, preserving resilience offline at the cost of higher initial mental load.";
    }
    if (internalCount === 0) {
      return "You routed every figure through external lookup, buying speed online while leaving zero fallback once connectivity dropped.";
    }
    return `You reorganized memory across a transactive split (${internalCount} held internally, ${4 - internalCount} indexed externally), protecting core safety triggers while outsourcing routine scheduling strings.`;
  };

  return (
    <article className="pb-16">
      {/* Approved Editorial Chapter Opening — Preserved */}
      <header className="mx-auto max-w-[68ch] space-y-5 pt-4 pb-8 sm:pt-8">
        <div className="space-y-2">
          <div className="h-0.5 w-8 bg-adaptive" aria-hidden="true" />
          <p className="font-body text-[13px] font-medium text-adaptive">
            Chapter I · Memory and Transactive Routing
          </p>
        </div>

        <h1 className="text-balance font-condensed text-[38px] font-semibold leading-[1.02] tracking-[0.005em] text-ink sm:text-[52px]">
          Remembering Where to Look
        </h1>

        <p className="font-body text-lg leading-[1.6] text-ink-secondary sm:text-[19px]">
          {ADAPTIVE_MEMORY_DATA.lead}
        </p>
      </header>

      <figure className="mx-auto max-w-5xl space-y-2.5 pb-10">
        <div className="relative h-[220px] w-full overflow-hidden border border-rule bg-obsidian sm:h-[320px] lg:h-[360px]">
          <Image
            src="/images/adaptive/memory-transit.jpg"
            alt="Commuters waiting on a dimly lit metro station platform at night beneath overhead architectural bays"
            fill
            sizes="(min-width: 1024px) 1024px, 100vw"
            className="object-cover"
            style={{
              objectPosition: "50% 48%",
              filter: "contrast(1.05) saturate(0.84) brightness(0.9)",
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage:
                "linear-gradient(180deg, rgba(11,13,17,0.08) 0%, rgba(11,13,17,0.45) 100%)",
            }}
          />
        </div>
        <figcaption className="font-body text-xs text-ink-muted">
          Field scene: Late-evening rail transit platform. Photograph: JIP · CC BY-SA 4.0
        </figcaption>
      </figure>

      {/* Editorial Feature Body */}
      <div className="mx-auto max-w-5xl space-y-10">
        <section className="grid grid-cols-1 gap-6 border-b border-rule pb-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-baseline">
          <h2 className="font-condensed text-[28px] font-medium leading-[1.12] text-ink sm:text-[32px]">
            {ADAPTIVE_MEMORY_DATA.situationTitle}
          </h2>
          <p className="font-body text-base leading-[1.7] text-ink-secondary">
            {ADAPTIVE_MEMORY_DATA.situationBody}
          </p>
        </section>

        {step === "allocate" && (
          <section className="space-y-9">
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <p className="max-w-[56ch] font-body text-[15px] leading-relaxed text-ink">
                Solid periwinkle rules remain encoded inside your biological recall. Dashed muted rules rely on an external pointer to retrieve when needed.
              </p>
              <p className="font-body text-sm tabular-nums text-adaptive">
                {internalCount} held internally, {4 - internalCount} indexed externally
              </p>
            </div>

            <div className="grid grid-cols-1 gap-x-14 gap-y-10 md:grid-cols-2">
              {rules.map((rule) => {
                const mode = allocations[rule.id];
                const isHeld = mode === "hold_internal";
                return (
                  <div
                    key={rule.id}
                    className={`flex flex-col justify-between gap-5 pt-5 transition-colors duration-200 ${
                      isHeld
                        ? "border-t-2 border-adaptive"
                        : "border-t border-dashed border-rule-strong"
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="font-condensed text-2xl font-medium text-ink">
                          {rule.title}
                        </h3>
                        <span
                          className={`font-body text-xs font-medium ${
                            isHeld ? "text-adaptive" : "text-ink-muted"
                          }`}
                        >
                          {isHeld ? "Biological memory" : "External pointer"}
                        </span>
                      </div>
                      <p className="font-body text-[15px] leading-[1.65] text-ink">
                        {rule.spec}
                      </p>
                      <p className="font-body text-xs leading-relaxed text-ink-muted">
                        {rule.stakes}
                      </p>
                    </div>

                    <div
                      role="group"
                      aria-label={`Memory strategy for ${rule.title}`}
                      className="flex flex-wrap items-center gap-5 border-t border-rule/60 pt-3"
                    >
                      <button
                        type="button"
                        onClick={() => setAllocation(rule.id, "hold_internal")}
                        aria-pressed={isHeld}
                        className={`min-h-11 whitespace-nowrap touch-manipulation cursor-pointer border-b-2 pb-1 font-body text-xs font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-focus ${
                          isHeld
                            ? "border-adaptive text-ink"
                            : "border-transparent text-ink-muted hover:text-ink-secondary"
                        }`}
                      >
                        Hold in memory
                      </button>
                      <button
                        type="button"
                        onClick={() => setAllocation(rule.id, "index_ai")}
                        aria-pressed={!isHeld}
                        className={`min-h-11 whitespace-nowrap touch-manipulation cursor-pointer border-b-2 pb-1 font-body text-xs font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-focus ${
                          !isHeld
                            ? "border-ink-secondary text-ink"
                            : "border-transparent text-ink-muted hover:text-ink-secondary"
                        }`}
                      >
                        Index in AI lookup
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pt-2">
              <Button
                label="Enter online corridor briefing"
                variant="primary"
                size="lg"
                onClick={() => setStep("online")}
              />
            </div>
          </section>
        )}

        {step === "online" && (
          <section className="grid grid-cols-1 gap-10 lg:grid-cols-[0.88fr_1.12fr] lg:items-start">
            <div className="space-y-5">
              <div className="flex items-center gap-2.5">
                <StatusDot variant="accent" label="Workspace lookup active" />
                <span className="font-body text-xs font-medium text-adaptive">
                  10:15 · Operations Connected
                </span>
              </div>
              <h3 className="font-condensed text-[30px] font-medium leading-[1.12] text-ink">
                While links stay open, lookup feels indistinguishable from knowing.
              </h3>
              <p className="font-body text-[15px] leading-[1.7] text-ink-secondary">
                Every threshold surfaces cleanly on request, hiding whether a rule rests inside personal recall or across a transactive index.
              </p>
              <p className="font-body text-sm leading-[1.65] text-ink-secondary">
                Twenty minutes later, regional corridor telemetry cuts out and workspace search goes silent.
              </p>

              <div className="flex flex-wrap gap-3 pt-2">
                <Button
                  label="Simulate offline briefing check"
                  variant="primary"
                  size="lg"
                  onClick={() => {
                    setAnswers({});
                    setStep("offline");
                  }}
                />
                <Button
                  label="Adjust allocation"
                  variant="secondary"
                  size="lg"
                  onClick={() => setStep("allocate")}
                />
              </div>
            </div>

            <dl className="divide-y divide-rule border-y border-rule bg-obsidian/50 px-6">
              {rules.map((rule) => {
                const isIndexed = allocations[rule.id] === "index_ai";
                return (
                  <div key={rule.id} className="space-y-1 py-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <dt className="font-body text-sm font-semibold text-ink">
                        {rule.title}
                      </dt>
                      <span
                        className={`font-body text-xs ${
                          isIndexed ? "text-ink-muted" : "text-adaptive"
                        }`}
                      >
                        {isIndexed ? "Resolved via AI pointer" : "Encoded in memory"}
                      </span>
                    </div>
                    <dd className="font-body text-sm leading-relaxed text-ink-secondary">
                      {rule.spec}
                    </dd>
                  </div>
                );
              })}
            </dl>
          </section>
        )}

        {step === "offline" && (
          <section className="mx-auto max-w-[68ch] space-y-8">
            <div className="space-y-2.5">
              <div className="flex items-center gap-2.5">
                <StatusDot variant="warning" label="External lookup offline" />
                <span className="font-body text-xs font-medium text-dependent">
                  10:34 · Corridor Link Lost
                </span>
              </div>
              <h3 className="font-condensed text-[28px] font-medium leading-[1.14] text-ink">
                Without the index, only encoded thresholds remain available.
              </h3>
              <p className="font-body text-[15px] leading-[1.7] text-ink-secondary">
                With workspace lookup unreachable, settle each operating parameter directly from recall.
              </p>
            </div>

            <div className="divide-y divide-rule border-y border-rule">
              {rules.map((rule) => {
                const selected = answers[rule.id];
                const wasHeld = allocations[rule.id] === "hold_internal";
                return (
                  <div key={rule.id} className="space-y-4 py-6">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="font-body text-xs font-medium text-ink-muted">
                        {rule.title}
                      </span>
                      <span
                        className={`font-body text-xs ${
                          wasHeld ? "text-adaptive" : "text-ink-muted"
                        }`}
                      >
                        {wasHeld ? "Held internally" : "Previously indexed externally"}
                      </span>
                    </div>

                    <p className="font-condensed text-[22px] font-medium leading-snug text-ink">
                      {rule.recallPrompt}
                    </p>

                    <div
                      role="group"
                      aria-label={rule.recallPrompt}
                      className="flex flex-wrap gap-x-6 gap-y-2"
                    >
                      {rule.recallOptions.map((opt, idx) => {
                        const isChosen = selected === idx;
                        return (
                          <button
                            key={opt}
                            type="button"
                            aria-pressed={isChosen}
                            onClick={() =>
                              setAnswers((prev) => ({
                                ...prev,
                                [rule.id]: idx,
                              }))
                            }
                            className={`min-h-11 whitespace-nowrap touch-manipulation cursor-pointer border-b-2 pb-1 font-body text-[15px] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-focus ${
                              isChosen
                                ? "border-adaptive font-semibold text-ink"
                                : "border-rule text-ink-secondary hover:border-rule-strong hover:text-ink"
                            }`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            <Button
              label="Read chapter findings"
              variant="primary"
              size="lg"
              isDisabled={!allAnswered}
              onClick={() => setStep("comparison")}
            />
          </section>
        )}

        {step === "comparison" && (
          <section className="mx-auto max-w-[68ch] space-y-8 pt-2">
            <div className="space-y-5 border-t border-rule-strong pt-7">
              <p className="font-body text-xs font-medium text-adaptive">
                Chapter finding
              </p>
              <blockquote className="font-condensed text-[28px] font-medium leading-[1.16] text-ink sm:text-[32px]">
                {computeTradeOffSummary()}
              </blockquote>
              <p className="font-body text-base leading-[1.7] text-ink-secondary">
                Once external search vanished, biological recall held on{" "}
                <strong className="font-medium tabular-nums text-ink">
                  {heldRules.length > 0
                    ? `${offlineHeldCorrect} of ${heldRules.length} internalized`
                    : "no internalized"}
                </strong>{" "}
                parameters, compared with{" "}
                <strong className="font-medium tabular-nums text-ink">
                  {offloadedRules.length > 0
                    ? `${offlineOffloadedCorrect} of ${offloadedRules.length} externally indexed`
                    : "zero externally indexed"}
                </strong>{" "}
                parameters.
              </p>
            </div>

            <div className="space-y-2 border-l-2 border-rule-strong pl-5">
              <h3 className="font-body text-xs font-semibold text-ink">
                Research context
              </h3>
              <p className="font-body text-sm leading-[1.7] text-ink-secondary">
                {ADAPTIVE_MEMORY_DATA.evidenceNote}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 border-t border-rule pt-6">
              <Button
                label="Continue to Emotion"
                variant="primary"
                size="lg"
                onClick={() =>
                  onComplete({
                    allocations,
                    internalCount,
                    offlineHeldCorrect,
                    offlineHeldTotal: heldRules.length,
                    offlineOffloadedCorrect,
                    offlineOffloadedTotal: offloadedRules.length,
                    tradeOffSummary: computeTradeOffSummary(),
                  })
                }
              />
              <Button
                label="Revisit allocation"
                variant="secondary"
                size="lg"
                onClick={() => {
                  setAnswers({});
                  setStep("allocate");
                }}
              />
            </div>
          </section>
        )}
      </div>
    </article>
  );
}
