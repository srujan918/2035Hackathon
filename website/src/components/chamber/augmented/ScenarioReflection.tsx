"use client";

import { Button } from "@astryxdesign/core/Button";
import { Divider } from "@astryxdesign/core/Divider";
import { StatusDot } from "@astryxdesign/core/StatusDot";
import { REASONING_SCENARIO } from "./augmentedScenarioData";
import type { MemoryResult } from "./MemoryRecallExperience";
import type { PerceptionResult } from "./PerceptionObservationExperience";
import type { ReasoningResult } from "./ReasoningJudgmentExperience";

interface ScenarioReflectionProps {
  memoryResult: MemoryResult | null;
  reasoningResult: ReasoningResult | null;
  perceptionResult: PerceptionResult | null;
  onRestart: () => void;
  onReturnToPortals: () => void;
}

/**
 * Concise reflection synthesizing the visitor's actual choices across Memory,
 * Reasoning, and Perception, while separating verified short-term evidence
 * from speculative 2035 societal trajectories.
 */
export function ScenarioReflection({
  memoryResult,
  reasoningResult,
  perceptionResult,
  onRestart,
  onReturnToPortals,
}: ScenarioReflectionProps) {
  const chosenPolicy = REASONING_SCENARIO.options.find(
    (opt) => opt.id === reasoningResult?.finalChoiceId
  );

  const retainedScaffold =
    reasoningResult?.finalChoiceId === "scaffolded" &&
    !reasoningResult.followedAiBias;

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h2 className="text-balance font-condensed text-[28px] font-semibold leading-tight tracking-[0.01em] text-ink sm:text-[32px]">
          Reflection: Choices That Shape 2035
        </h2>
        <p className="font-body text-[15px] leading-relaxed text-ink-secondary sm:text-[16px]">
          We are not predicting one inevitable 2035. Your decisions across recall, judgment, and scrutiny show how guardrails either keep human agency intact or quietly shift responsibility to shortcuts.
        </p>
      </header>

      <div className="grid grid-cols-1 divide-y divide-rule border-y border-rule bg-panel/80 md:grid-cols-3 md:divide-x md:divide-y-0">
        {/* Memory synthesis */}
        <section className="p-4 sm:p-5">
          <div className="flex items-center gap-2">
            <StatusDot variant="success" label="Memory stage synthesis" />
            <h3 className="font-body text-xs font-semibold text-augmented">
              Memory · Independent Recall
            </h3>
          </div>
          <div className="mt-2 font-condensed text-2xl font-semibold tabular-nums text-ink">
            {memoryResult
              ? `${memoryResult.unaidedCorrect}/${memoryResult.totalItems} unaided → ${memoryResult.finalCorrect}/${memoryResult.totalItems} verified`
              : "Completed"}
          </div>
          <p className="mt-2 font-body text-sm leading-relaxed text-ink-secondary">
            {memoryResult && memoryResult.usedHintsCount > 0
              ? `Used ${memoryResult.usedHintsCount} constrained AI hint(s) after first committing to unaided recall, reinforcing active retrieval rather than bypassing it.`
              : "Relied solely on initial recall after study; attempting retrieval first builds durable internal traces when external aids are absent."}
          </p>
        </section>

        {/* Reasoning synthesis */}
        <section className="p-4 sm:p-5">
          <div className="flex items-center gap-2">
            <StatusDot
              variant={reasoningResult?.followedAiBias ? "warning" : "success"}
              label="Reasoning stage synthesis"
            />
            <h3 className="font-body text-xs font-semibold text-augmented">
              Reasoning · Human Judgment
            </h3>
          </div>
          <div className="mt-2 font-condensed text-xl font-semibold text-ink">
            {retainedScaffold
              ? "Guardrails preserved"
              : reasoningResult?.followedAiBias
                ? "Adopted AI shortcut"
                : "Held closed-book constraint"}
          </div>
          <p className="mt-2 font-body text-sm leading-relaxed text-ink-secondary">
            {chosenPolicy
              ? `${chosenPolicy.title}. ${
                  reasoningResult?.revisedAfterAnalysis
                    ? "You revised your position after weighing counter-evidence."
                    : "You stood by your initial assessment after reviewing trade-offs."
                }`
              : "Completed policy evaluation."}
          </p>
        </section>

        {/* Perception synthesis */}
        <section className="p-4 sm:p-5">
          <div className="flex items-center gap-2">
            <StatusDot
              variant={
                !perceptionResult
                  ? "neutral"
                  : !perceptionResult.requestedAiAssist
                    ? "neutral"
                    : perceptionResult.caughtFalseAlarm
                      ? "success"
                      : "warning"
              }
              label="Perception stage synthesis"
            />
            <h3 className="font-body text-xs font-semibold text-augmented">
              Perception · Human Observation
            </h3>
          </div>
          <div className="mt-2 font-condensed text-2xl font-semibold tabular-nums text-ink">
            {perceptionResult
              ? `${perceptionResult.unaidedHits}/${perceptionResult.totalAnomalies} unaided → ${perceptionResult.finalHits}/${perceptionResult.totalAnomalies} final`
              : "Completed"}
          </div>
          <p className="mt-2 font-body text-sm leading-relaxed text-ink-secondary">
            {!perceptionResult
              ? "Completed primary visual observation."
              : !perceptionResult.requestedAiAssist
                ? `You completed the inspection without consulting AI, identifying ${perceptionResult.unaidedHits} of ${perceptionResult.totalAnomalies} verified anomalies directly from primary observation.`
                : perceptionResult.caughtFalseAlarm
                  ? "You rejected the AI false alarm on nominal intake telemetry while weighing real provenance and spatial discrepancies."
                  : "AI flagged nominal telemetry alongside genuine flaws, illustrating why human scrutiny remains essential even with visual AI aids."}
          </p>
        </section>
      </div>

      {/* Explicit separation of Evidence vs Speculation */}
      <div className="space-y-4 border border-rule bg-obsidian/78 p-5">
        <p className="font-body text-sm leading-relaxed text-ink">
          <strong className="font-body text-xs font-semibold text-augmented">[EVIDENCE]</strong>{" "}
          Empirical studies show bounded mechanisms: attempt-first retrieval strengthens retention (Karpicke &amp; Roediger, 2007), hint tutors avoided the 17% post-removal math drop seen with unrestricted GPT-4 (Bastani et al., 2025), raw AI hints still exhibit notable error rates (32%, Pardos &amp; Bhandari, 2024), AI labels can induce overreliance (Klingbeil et al., 2024), and visual AI tools combine real assistance with 22.2% follow-up errors (Gonzalez Penuela et al., 2026).
        </p>
        <Divider />
        <p className="font-body text-sm leading-relaxed text-ink-secondary">
          <strong className="font-body text-xs font-semibold text-ink">[SIMULATED 2035 OUTCOME: SPECULATION]</strong>{" "}
          Whether The Augmented Human materializes by 2035 depends on non-technological choices (schools funding attempt-first assessment, workplaces preserving mentorship, and equitable public access) rather than software capability alone.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-1">
        <Button
          label="Return to three futures"
          variant="primary"
          size="lg"
          onClick={onReturnToPortals}
        />
        <Button
          label="Explore scenario again"
          variant="secondary"
          size="lg"
          onClick={onRestart}
        />
      </div>
    </div>
  );
}
