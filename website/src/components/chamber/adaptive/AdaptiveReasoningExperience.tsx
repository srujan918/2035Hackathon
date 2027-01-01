"use client";

import Image from "next/image";
import { useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import {
  ADAPTIVE_REASONING_DATA,
  type AdaptiveReasoningResult,
  type ReasoningRoleId,
} from "./adaptiveScenarioData";

interface AdaptiveReasoningExperienceProps {
  initialResult: AdaptiveReasoningResult | null;
  onComplete: (result: AdaptiveReasoningResult) => void;
  onBackToPrevious: () => void;
}

type ReasoningStep = "frame" | "workflow" | "outcome";

/**
 * Chapter III: Problem-Solving — Evaluator vs. Operator Split.
 * Preserves approved editorial opener while presenting regional pilot conditions,
 * strategic drafting modes, margin blind-spot auditing, and workforce consequences
 * as an investigative editorial feature.
 */
export function AdaptiveReasoningExperience({
  initialResult,
  onComplete,
  onBackToPrevious,
}: AdaptiveReasoningExperienceProps) {
  const [step, setStep] = useState<ReasoningStep>(
    initialResult ? "outcome" : "frame"
  );
  const [constraint, setConstraint] = useState<string>(
    initialResult?.priorityConstraint ?? ""
  );
  const [roleId, setRoleId] = useState<ReasoningRoleId>(
    initialResult?.chosenRoleId ?? "evaluator"
  );
  const [inspectedBlindSpots, setInspectedBlindSpots] = useState<boolean>(
    initialResult?.spottedHomogenization ?? false
  );

  const selectedRole =
    ADAPTIVE_REASONING_DATA.roles.find((r) => r.id === roleId) ??
    ADAPTIVE_REASONING_DATA.roles[1];

  return (
    <article className="pb-16">
      {/* Approved Editorial Chapter Opening — Preserved */}
      <header className="mx-auto max-w-[68ch] space-y-5 pt-4 pb-8 sm:pt-8">
        <div className="space-y-2">
          <div className="h-0.5 w-8 bg-adaptive" aria-hidden="true" />
          <p className="font-body text-[13px] font-medium text-adaptive">
            Chapter III · Reasoning and the Evaluator Divide
          </p>
        </div>

        <h1 className="text-balance font-condensed text-[38px] font-semibold leading-[1.02] tracking-[0.005em] text-ink sm:text-[52px]">
          Speed for the Operator, Judgment for the Evaluator
        </h1>

        <p className="font-body text-lg leading-[1.6] text-ink-secondary sm:text-[19px]">
          {ADAPTIVE_REASONING_DATA.lead}
        </p>
      </header>

      <figure className="mx-auto max-w-5xl space-y-2.5 pb-10">
        <div className="relative h-[220px] w-full overflow-hidden border border-rule bg-obsidian sm:h-[320px] lg:h-[380px]">
          <Image
            src="/images/adaptive/reasoning-classroom.jpg"
            alt="Students gathered around wooden desks with print notebooks while an instructor leads discussion in an Indian classroom"
            fill
            sizes="(min-width: 1024px) 1024px, 100vw"
            className="object-cover"
            style={{
              objectPosition: "50% 35%",
              filter: "contrast(1.04) saturate(0.84) brightness(0.9)",
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage:
                "linear-gradient(180deg, rgba(11,13,17,0.06) 0%, rgba(11,13,17,0.42) 100%)",
            }}
          />
        </div>
        <figcaption className="font-body text-xs text-ink-muted">
          Field scene: Regional classroom discussion without persistent digital connectivity. Photograph: Jagseer S Sidhu · CC BY-SA 4.0
        </figcaption>
      </figure>

      {/* Investigative Brief Context with Regional Reality Figures */}
      <div className="mx-auto max-w-5xl space-y-10">
        <section className="grid grid-cols-1 gap-8 border-y border-rule py-7 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
          <div className="space-y-2.5">
            <h2 className="font-condensed text-[28px] font-medium leading-[1.12] text-ink">
              {ADAPTIVE_REASONING_DATA.situationTitle}
            </h2>
            <p className="font-body text-base leading-[1.7] text-ink-secondary">
              {ADAPTIVE_REASONING_DATA.situationBody}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-6 border-t border-rule pt-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
            <div className="space-y-1">
              <div className="font-condensed text-3xl font-semibold tabular-nums text-ink">
                32.6%
              </div>
              <p className="font-body text-xs leading-relaxed text-ink-muted">
                Indian schools without internet connectivity (UDISE+ 2025 to 26)
              </p>
            </div>
            <div className="space-y-1">
              <div className="font-condensed text-3xl font-semibold tabular-nums text-adaptive">
                &lt;15%
              </div>
              <p className="font-body text-xs leading-relaxed text-ink-muted">
                Population comfortable working in English nationwide
              </p>
            </div>
          </div>
        </section>

        {step === "frame" && (
          <section className="mx-auto max-w-[68ch] space-y-7">
            <p className="font-body text-[15px] font-medium text-ink">
              Before opening drafting tools, name the non-negotiable condition your pilot must protect:
            </p>

            <div
              role="group"
              aria-label="Protected regional constraint"
              className="space-y-4"
            >
              {ADAPTIVE_REASONING_DATA.constraints.map((item) => {
                const isSelected = constraint === item;
                return (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setConstraint(item)}
                    className={`min-h-11 w-full cursor-pointer border-l-2 py-2.5 pl-5 text-left font-body text-base leading-[1.6] transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-focus ${
                      isSelected
                        ? "border-adaptive bg-obsidian/55 text-ink font-medium"
                        : "border-rule text-ink-secondary hover:border-rule-strong hover:text-ink"
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <Button
                label="Choose strategic approach"
                variant="primary"
                size="lg"
                isDisabled={!constraint}
                onClick={() => setStep("workflow")}
              />
              <Button
                label="Previous: Emotion"
                variant="secondary"
                size="lg"
                onClick={onBackToPrevious}
              />
            </div>
          </section>
        )}

        {step === "workflow" && (
          <section className="grid grid-cols-1 gap-10 lg:grid-cols-[0.84fr_1.16fr] lg:items-start">
            <div className="space-y-6">
              <p className="font-body text-sm leading-relaxed text-ink-secondary">
                Choose how you divide drafting and oversight under the 45-minute clock:
              </p>

              <div
                role="group"
                aria-label="Strategic drafting workflow"
                className="space-y-5"
              >
                {ADAPTIVE_REASONING_DATA.roles.map((r) => {
                  const isSelected = roleId === r.id;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setRoleId(r.id)}
                      className={`min-h-11 w-full cursor-pointer border-l-2 py-2.5 pl-5 text-left transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-focus ${
                        isSelected
                          ? "border-adaptive bg-obsidian/55"
                          : "border-rule hover:border-rule-strong"
                      }`}
                    >
                      <div
                        className={`font-condensed text-xl font-medium ${
                          isSelected ? "text-ink" : "text-ink-secondary"
                        }`}
                      >
                        {r.title}
                      </div>
                      <p className="mt-1 font-body text-xs leading-relaxed text-ink-muted">
                        {r.summary}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <Button
                  label="Sign off this brief"
                  variant="primary"
                  size="lg"
                  onClick={() => setStep("outcome")}
                />
                <Button
                  label="Edit regional priority"
                  variant="secondary"
                  size="lg"
                  onClick={() => setStep("frame")}
                />
              </div>
            </div>

            {/* Annotated Investigative Document Manuscript */}
            <div className="space-y-6 border-t-2 border-adaptive bg-obsidian/55 px-6 py-7 sm:px-8">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1">
                  <p className="font-body text-xs font-medium text-adaptive">
                    {selectedRole.roleTag}
                  </p>
                  <h3 className="font-condensed text-2xl font-medium text-ink">
                    {selectedRole.draftTitle}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setInspectedBlindSpots((prev) => !prev)}
                  aria-expanded={inspectedBlindSpots}
                  className="min-h-11 whitespace-nowrap touch-manipulation cursor-pointer border-b-2 border-rule-strong pb-1 font-body text-xs font-medium text-ink transition-colors hover:border-adaptive focus:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                >
                  {inspectedBlindSpots
                    ? "Hide margin audit"
                    : "Audit hidden blind spots"}
                </button>
              </div>

              <p className="font-body text-base leading-[1.72] text-ink">
                {selectedRole.draftBody}
              </p>

              {inspectedBlindSpots && (
                <div className="space-y-2 border-l-2 border-dependent/80 pl-5">
                  <p className="font-body text-xs font-semibold text-dependent">
                    Margin audit note
                  </p>
                  <p className="font-body text-sm leading-[1.7] text-ink-secondary">
                    {selectedRole.hiddenBlindSpot}
                  </p>
                </div>
              )}
            </div>
          </section>
        )}

        {step === "outcome" && (
          <section className="mx-auto max-w-[68ch] space-y-8 pt-2">
            <div className="space-y-5 border-t border-rule-strong pt-7">
              <p className="font-body text-xs font-medium text-adaptive">
                Chapter finding
              </p>
              <h3 className="font-condensed text-[30px] font-medium leading-[1.15] text-ink">
                {selectedRole.title}
              </h3>
              <p className="font-body text-base leading-[1.72] text-ink">
                {selectedRole.speedGain}
              </p>
              <p className="font-body text-[15px] leading-[1.72] text-ink-secondary">
                {selectedRole.cognitiveShift}
              </p>
            </div>

            <div className="space-y-2 border-l-2 border-rule-strong pl-5">
              <h4 className="font-body text-xs font-semibold text-ink">
                Junior skill pipeline consequence
              </h4>
              <p className="font-body text-sm leading-[1.7] text-ink-secondary">
                {selectedRole.laborImplication}
              </p>
              <p className="pt-1 font-body text-xs text-ink-muted">
                Protected constraint: {constraint || ADAPTIVE_REASONING_DATA.constraints[0]} ·{" "}
                {inspectedBlindSpots
                  ? "Margin blind spots inspected before sign-off."
                  : "Signed off without running a secondary blind-spot check."}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 border-t border-rule pt-6">
              <Button
                label="Continue to Perception"
                variant="primary"
                size="lg"
                onClick={() =>
                  onComplete({
                    priorityConstraint:
                      constraint || ADAPTIVE_REASONING_DATA.constraints[0],
                    chosenRoleId: roleId,
                    spottedHomogenization: inspectedBlindSpots,
                  })
                }
              />
              <Button
                label="Compare strategies again"
                variant="secondary"
                size="lg"
                onClick={() => setStep("workflow")}
              />
            </div>
          </section>
        )}
      </div>
    </article>
  );
}
