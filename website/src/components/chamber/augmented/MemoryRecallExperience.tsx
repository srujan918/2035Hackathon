"use client";

import { useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { Divider } from "@astryxdesign/core/Divider";
import { SelectableCard } from "@astryxdesign/core/SelectableCard";
import { SelectableCardGroup } from "@astryxdesign/core/SelectableCardGroup";
import { StatusDot } from "@astryxdesign/core/StatusDot";
import { MEMORY_SCENARIO } from "./augmentedScenarioData";

export interface MemoryResult {
  unaidedCorrect: number;
  finalCorrect: number;
  usedHintsCount: number;
  totalItems: number;
}

interface MemoryRecallExperienceProps {
  onComplete: (result: MemoryResult) => void;
}

type MemoryStep = "study" | "recall" | "verified";

/**
 * Interactive Memory — Independent Recall task:
 * Visitors review three grounded empirical findings, attempt recall without the brief
 * visible, optionally consult Socratic AI hints before locking final answers, and inspect
 * retention vs. lookup dynamics.
 */
export function MemoryRecallExperience({
  onComplete,
}: MemoryRecallExperienceProps) {
  const [step, setStep] = useState<MemoryStep>("study");
  const [unaidedAnswers, setUnaidedAnswers] = useState<Record<string, number>>({});
  const [finalAnswers, setFinalAnswers] = useState<Record<string, number>>({});
  const [hintsOpened, setHintsOpened] = useState<Record<string, boolean>>({});
  const [recallLocked, setRecallLocked] = useState(false);

  const items = MEMORY_SCENARIO.items;
  const allUnaidedChosen = items.every((item) => unaidedAnswers[item.id] !== undefined);
  const allFinalChosen = items.every((item) => finalAnswers[item.id] !== undefined);

  const handleSelectOption = (itemId: string, optionIdx: number) => {
    if (!recallLocked) {
      setUnaidedAnswers((prev) => ({ ...prev, [itemId]: optionIdx }));
      setFinalAnswers((prev) => ({ ...prev, [itemId]: optionIdx }));
    } else {
      setFinalAnswers((prev) => ({ ...prev, [itemId]: optionIdx }));
    }
  };

  const handleLockInitialRecall = () => {
    if (!allUnaidedChosen) return;
    setRecallLocked(true);
  };

  const handleRevealHint = (itemId: string) => {
    if (!recallLocked) return;
    setHintsOpened((prev) => ({ ...prev, [itemId]: true }));
  };

  const unaidedCorrect = items.filter(
    (item) => unaidedAnswers[item.id] === item.correctIndex
  ).length;
  const finalCorrect = items.filter(
    (item) => finalAnswers[item.id] === item.correctIndex
  ).length;
  const usedHintsCount = Object.values(hintsOpened).filter(Boolean).length;

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h2 className="text-balance font-condensed text-[28px] font-semibold leading-tight tracking-[0.01em] text-ink sm:text-[32px]">
          {MEMORY_SCENARIO.title}
        </h2>
        <p className="font-body text-[15px] leading-relaxed text-ink-secondary sm:text-[16px]">
          {MEMORY_SCENARIO.subtitle}
        </p>
      </header>

      {step === "study" && (
        <div className="space-y-5">
          <Divider variant="strong" />
          <div className="space-y-4 bg-obsidian/70 px-4 py-5 sm:px-6">
            <h3 className="font-condensed text-xl font-medium tracking-[0.01em] text-ink">
              {MEMORY_SCENARIO.briefTitle}
            </h3>
            <p className="font-body text-sm leading-relaxed text-ink-secondary sm:text-[15px]">
              {MEMORY_SCENARIO.briefSummary}
            </p>
            <ol className="divide-y divide-rule border-t border-rule font-body text-sm leading-relaxed text-ink sm:text-[15px]">
              {MEMORY_SCENARIO.briefPoints.map((point, idx) => (
                <li
                  key={idx}
                  className="grid grid-cols-[28px_1fr] items-baseline gap-3 py-3"
                >
                  <span className="font-body text-xs font-semibold tabular-nums text-augmented">
                    0{idx + 1}
                  </span>
                  <span>{point}</span>
                </li>
              ))}
            </ol>
          </div>
          <Divider variant="strong" />
          <div className="pt-1">
            <Button
              label="Attempt independent recall"
              variant="primary"
              size="lg"
              onClick={() => setStep("recall")}
            />
          </div>
        </div>
      )}

      {step === "recall" && (
        <div className="space-y-5">
          <p className="font-body text-sm text-ink-secondary">
            {!recallLocked
              ? "Step 1: Record your unaided answer for all three items. AI verification unlocks only after your initial recall is submitted."
              : "Step 2: Your unaided attempt is recorded. Request a constrained AI hint if you want to stress-test an answer before final verification."}
          </p>

          <div className="divide-y divide-rule border-y border-rule bg-obsidian/65 px-4 sm:px-6">
            {items.map((item) => {
              const selected = finalAnswers[item.id];
              const hintVisible = Boolean(hintsOpened[item.id]);

              return (
                <div key={item.id} className="space-y-3 py-5">
                  <SelectableCardGroup
                    type="single"
                    label={item.label}
                    value={selected !== undefined ? String(selected) : null}
                    onChange={(val) =>
                      handleSelectOption(item.id, Number(val))
                    }
                    controlClassName="grid grid-cols-1 gap-2.5 sm:grid-cols-3"
                  >
                    {item.options.map((opt, optIdx) => (
                      <SelectableCard
                        key={opt}
                        value={String(optIdx)}
                        label={opt}
                        padding={3}
                        width="100%"
                      >
                        <span className="font-body text-[14px] leading-snug text-ink">
                          {opt}
                        </span>
                      </SelectableCard>
                    ))}
                  </SelectableCardGroup>

                  {recallLocked && (
                    <div className="pt-1">
                      {!hintVisible ? (
                        <Button
                          label="Request AI hint"
                          variant="secondary"
                          size="lg"
                          onClick={() => handleRevealHint(item.id)}
                        />
                      ) : (
                        <div className="flex items-start gap-2.5 border-t border-rule pt-3">
                          <StatusDot
                            variant="success"
                            label="Constrained AI hint"
                            className="mt-1.5 shrink-0"
                          />
                          <p className="font-body text-[13px] leading-relaxed text-ink-secondary">
                            {item.aiHint}
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            {!recallLocked ? (
              <Button
                label="Lock unaided recall"
                variant="primary"
                size="lg"
                isDisabled={!allUnaidedChosen}
                onClick={handleLockInitialRecall}
              />
            ) : (
              <Button
                label="Verify against evidence"
                variant="primary"
                size="lg"
                isDisabled={!allFinalChosen}
                onClick={() => setStep("verified")}
              />
            )}
          </div>
        </div>
      )}

      {step === "verified" && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 divide-y divide-rule border-y border-rule bg-obsidian/78 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            <div className="p-4">
              <div className="font-body text-xs font-semibold text-augmented">
                Unaided recall
              </div>
              <div className="mt-1 font-condensed text-2xl font-semibold tabular-nums text-ink">
                {unaidedCorrect} / {items.length}
              </div>
            </div>
            <div className="p-4">
              <div className="font-body text-xs font-semibold text-augmented">
                After hint check
              </div>
              <div className="mt-1 font-condensed text-2xl font-semibold tabular-nums text-ink">
                {finalCorrect} / {items.length}
              </div>
            </div>
            <div className="p-4">
              <div className="font-body text-xs font-semibold text-augmented">
                AI hints used
              </div>
              <div className="mt-1 font-condensed text-2xl font-semibold tabular-nums text-ink">
                {usedHintsCount} / {items.length}
              </div>
            </div>
          </div>

          <div className="divide-y divide-rule border-y border-rule bg-panel/75 px-4 sm:px-5">
            {items.map((item) => {
              const wasUnaidedRight = unaidedAnswers[item.id] === item.correctIndex;
              const isFinalRight = finalAnswers[item.id] === item.correctIndex;
              return (
                <div key={item.id} className="py-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <StatusDot
                        variant={isFinalRight ? "success" : "warning"}
                        label={isFinalRight ? "Verified" : "Incorrect"}
                      />
                      <span className="font-body text-sm font-semibold text-ink">
                        {item.fact}
                      </span>
                    </div>
                    <span className="font-body text-xs text-ink-secondary">
                      Unaided: {wasUnaidedRight ? "Recalled" : "Missed"} · Final:{" "}
                      {isFinalRight ? "Verified" : "Incorrect"}
                    </span>
                  </div>
                  <p className="mt-1.5 pl-4 font-body text-[13px] leading-relaxed text-ink-secondary">
                    {item.aiAuditNote}
                  </p>
                </div>
              );
            })}
          </div>

          <p className="font-body text-xs leading-relaxed text-ink-muted">
            {MEMORY_SCENARIO.evidenceTag}
          </p>

          <div className="pt-1">
            <Button
              label="Continue to Reasoning"
              variant="primary"
              size="lg"
              onClick={() =>
                onComplete({
                  unaidedCorrect,
                  finalCorrect,
                  usedHintsCount,
                  totalItems: items.length,
                })
              }
            />
          </div>
        </div>
      )}
    </div>
  );
}
