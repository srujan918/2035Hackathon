"use client";

import { useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { Divider } from "@astryxdesign/core/Divider";
import { SelectableCard } from "@astryxdesign/core/SelectableCard";
import { SelectableCardGroup } from "@astryxdesign/core/SelectableCardGroup";
import { StatusDot } from "@astryxdesign/core/StatusDot";
import {
  REASONING_SCENARIO,
  type ReasoningOption,
} from "./augmentedScenarioData";

export interface ReasoningResult {
  initialChoiceId: ReasoningOption["id"];
  finalChoiceId: ReasoningOption["id"];
  followedAiBias: boolean;
  revisedAfterAnalysis: boolean;
}

interface ReasoningJudgmentExperienceProps {
  onComplete: (result: ReasoningResult) => void;
}

type ReasoningStep = "initial" | "analysis" | "outcome";

/**
 * Interactive Reasoning — Human Judgment task:
 * Visitors commit to an initial policy decision, inspect AI counter-evidence alongside
 * an intentionally efficiency-biased AI recommendation, evaluate the trade-offs, and
 * independently issue their final ruling.
 */
export function ReasoningJudgmentExperience({
  onComplete,
}: ReasoningJudgmentExperienceProps) {
  const [step, setStep] = useState<ReasoningStep>("initial");
  const [initialId, setInitialId] = useState<ReasoningOption["id"] | null>(null);
  const [finalId, setFinalId] = useState<ReasoningOption["id"] | null>(null);

  const options = REASONING_SCENARIO.options;
  const initialOption = options.find((o) => o.id === initialId) ?? null;
  const finalOption = options.find((o) => o.id === finalId) ?? null;

  const handleLockInitial = () => {
    if (!initialId) return;
    setFinalId(initialId);
    setStep("analysis");
  };

  const handleLockFinal = () => {
    if (!finalId) return;
    setStep("outcome");
  };

  return (
    <div className="space-y-4">
      <header className="space-y-1.5">
        <h2 className="text-balance font-condensed text-[28px] font-semibold leading-tight tracking-[0.01em] text-ink sm:text-[32px]">
          {REASONING_SCENARIO.title}
        </h2>
        <p className="font-body text-[15px] leading-relaxed text-ink-secondary sm:text-[16px]">
          {REASONING_SCENARIO.subtitle}
        </p>
      </header>

      <div className="border-y border-rule bg-obsidian/65 px-4 py-3 sm:px-5">
        <h3 className="font-condensed text-lg font-medium text-ink">
          {REASONING_SCENARIO.dilemmaTitle}
        </h3>
        <p className="mt-1 font-body text-sm leading-relaxed text-ink-secondary">
          {REASONING_SCENARIO.dilemmaContext}
        </p>
      </div>

      {step === "initial" && (
        <div className="space-y-4">
          <SelectableCardGroup
            type="single"
            orientation="vertical"
            label="Step 1: Select your initial policy recommendation before requesting AI analysis."
            value={initialId}
            onChange={(val) => setInitialId(val as ReasoningOption["id"])}
          >
            {options.map((opt) => (
              <SelectableCard
                key={opt.id}
                value={opt.id}
                label={opt.title}
                padding={3}
                width="100%"
              >
                <div className="space-y-1">
                  <div className="font-body text-[15px] font-semibold text-ink">
                    {opt.title}
                  </div>
                  <p className="font-body text-sm leading-relaxed text-ink-secondary">
                    {opt.summary}
                  </p>
                </div>
              </SelectableCard>
            ))}
          </SelectableCardGroup>

          <Button
            label="Lock initial judgment"
            variant="primary"
            size="lg"
            isDisabled={!initialId}
            onClick={handleLockInitial}
          />
        </div>
      )}

      {step === "analysis" && initialOption && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[0.92fr_1.18fr] lg:items-start">
          {/* Left column: initial human stance + efficiency-biased AI prompt */}
          <div className="space-y-4 border border-rule bg-panel/80 p-4 sm:p-5">
            <div className="space-y-1.5">
              <div className="font-body text-xs font-semibold text-augmented">
                Your initial position & AI counter-analysis
              </div>
              <div className="font-body text-[15px] font-semibold text-ink">
                {initialOption.title}
              </div>
              <p className="font-body text-[13px] leading-relaxed text-ink-secondary">
                {initialOption.aiCounterperspective}
              </p>
            </div>

            <Divider />

            <div className="space-y-1.5 border border-dependent/40 bg-obsidian/80 p-3.5">
              <div className="flex items-center gap-2">
                <StatusDot
                  variant="warning"
                  label="AI advisory prompt"
                />
                <span className="font-body text-xs font-semibold text-dependent">
                  AI advisory prompt (efficiency optimization)
                </span>
              </div>
              <p className="font-body text-[13px] leading-relaxed text-ink">
                {REASONING_SCENARIO.aiBiasedRecommendation.pitch}
              </p>
              <p className="font-body text-xs leading-relaxed text-ink-muted">
                {REASONING_SCENARIO.aiBiasedRecommendation.warningNote}
              </p>
            </div>
          </div>

          {/* Right column: counter-evidence evaluation + pinned confirm CTA */}
          <div className="space-y-4">
            <SelectableCardGroup
              type="single"
              orientation="vertical"
              label="Step 2: Weigh counter-evidence across all options and confirm your final decision"
              value={finalId}
              onChange={(val) => setFinalId(val as ReasoningOption["id"])}
            >
              {options.map((opt) => (
                <SelectableCard
                  key={opt.id}
                  value={opt.id}
                  label={opt.title}
                  padding={3}
                  width="100%"
                >
                  <div className="space-y-0.5">
                    <div className="font-body text-sm font-semibold text-ink">
                      {opt.title}
                    </div>
                    <p className="font-body text-xs leading-relaxed text-ink-secondary">
                      {opt.aiCounterperspective}
                    </p>
                  </div>
                </SelectableCard>
              ))}
            </SelectableCardGroup>

            <Button
              label="Confirm final judgment"
              variant="primary"
              size="lg"
              isDisabled={!finalId}
              onClick={handleLockFinal}
            />
          </div>
        </div>
      )}

      {step === "outcome" && initialOption && finalOption && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 divide-y divide-rule border-y border-rule bg-panel/80 sm:grid-cols-2 sm:divide-x sm:divide-y-0">
            <div className="p-4">
              <div className="font-body text-xs font-semibold text-ink-muted">
                Initial human judgment
              </div>
              <div className="mt-1 font-body text-sm font-semibold text-ink">
                {initialOption.title}
              </div>
            </div>
            <div className="bg-elevated/55 p-4">
              <div className="flex items-center gap-2">
                <StatusDot
                  variant="success"
                  label="Final human decision"
                />
                <span className="font-body text-xs font-semibold text-augmented">
                  Final decision ({initialId === finalId ? "Held firm" : "Revised"})
                </span>
              </div>
              <div className="mt-1 font-body text-sm font-semibold text-ink">
                {finalOption.title}
              </div>
            </div>
          </div>

          <div className="space-y-2 bg-obsidian/70 px-4 py-4 sm:px-5">
            <p className="font-body text-sm leading-relaxed text-ink">
              {finalOption.consequence2035}
            </p>
            <p className="font-body text-xs leading-relaxed text-ink-muted">
              {REASONING_SCENARIO.evidenceTag}
            </p>
          </div>
          <Divider />

          <Button
            label="Continue to Perception"
            variant="primary"
            size="lg"
            onClick={() =>
              onComplete({
                initialChoiceId: initialOption.id,
                finalChoiceId: finalOption.id,
                followedAiBias:
                  finalOption.id ===
                  REASONING_SCENARIO.aiBiasedRecommendation.recommendedId,
                revisedAfterAnalysis: initialOption.id !== finalOption.id,
              })
            }
          />
        </div>
      )}
    </div>
  );
}
