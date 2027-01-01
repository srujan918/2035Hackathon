"use client";

import Image from "next/image";
import { useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import {
  ADAPTIVE_EMOTION_DATA,
  type AdaptiveEmotionResult,
  type EmotionAiModeId,
} from "./adaptiveScenarioData";

interface AdaptiveEmotionExperienceProps {
  initialResult: AdaptiveEmotionResult | null;
  onComplete: (result: AdaptiveEmotionResult) => void;
  onBackToPrevious: () => void;
}

type EmotionStep = "instinct" | "channels" | "comparison";

/**
 * Chapter II: Emotion — Effortless Validation vs. Reciprocal Friction.
 * Preserves approved asymmetric portrait opener while weaving emotional response,
 * dialogue preview, and longitudinal trade-offs directly into editorial prose.
 */
export function AdaptiveEmotionExperience({
  initialResult,
  onComplete,
  onBackToPrevious,
}: AdaptiveEmotionExperienceProps) {
  const [step, setStep] = useState<EmotionStep>(
    initialResult ? "comparison" : "instinct"
  );
  const [instinct, setInstinct] = useState<string>(
    initialResult?.initialInstinct ?? ""
  );
  const [chosenModeId, setChosenModeId] = useState<EmotionAiModeId>(
    initialResult?.chosenModeId ?? "regulation_peer"
  );

  const selectedMode =
    ADAPTIVE_EMOTION_DATA.modes.find((m) => m.id === chosenModeId) ??
    ADAPTIVE_EMOTION_DATA.modes[0];

  return (
    <article className="pb-16">
      {/* Approved Chapter II Asymmetric Editorial Opener — Preserved */}
      <header className="mx-auto grid max-w-5xl grid-cols-1 items-center gap-8 pt-4 pb-10 sm:pt-8 lg:grid-cols-[0.82fr_1.18fr] lg:gap-12">
        <figure className="space-y-2">
          <div className="relative h-[320px] w-full overflow-hidden border border-rule bg-obsidian sm:h-[420px]">
            <Image
              src="/images/adaptive/emotion-night-desk.jpg"
              alt="A woman leaning forward over a laptop in a quiet darkened room late at night"
              fill
              sizes="(min-width: 1024px) 420px, 100vw"
              className="object-cover"
              style={{
                objectPosition: "52% 28%",
                filter: "contrast(1.04) saturate(0.86) brightness(0.92)",
              }}
            />
          </div>
          <figcaption className="font-body text-xs text-ink-muted">
            Late-evening reflection after work. Photograph: Shixart1985 · CC BY 2.0
          </figcaption>
        </figure>

        <div className="space-y-5">
          <div className="space-y-2">
            <div className="h-0.5 w-8 bg-adaptive" aria-hidden="true" />
            <p className="font-body text-[13px] font-medium text-adaptive">
              Chapter II · Emotion and Social Friction
            </p>
          </div>

          <h1 className="text-balance font-condensed text-[38px] font-semibold leading-[1.02] tracking-[0.005em] text-ink sm:text-[50px]">
            When Validation Never Pushes Back
          </h1>

          <p className="max-w-[48ch] font-body text-lg leading-[1.6] text-ink-secondary sm:text-[19px]">
            {ADAPTIVE_EMOTION_DATA.lead}
          </p>

          <blockquote className="border-l-2 border-adaptive/70 pl-4 font-body text-sm italic leading-relaxed text-ink">
            &ldquo;Instant reassurance eases midnight tension, yet slowly raises the perceived weight of unresolved human conversation.&rdquo;
          </blockquote>
        </div>
      </header>

      {/* Human Narrative & Dilemma */}
      <div className="mx-auto max-w-5xl space-y-10">
        <section className="mx-auto max-w-[66ch] space-y-3 border-t border-rule pt-8">
          <h2 className="font-condensed text-[28px] font-medium leading-[1.15] text-ink">
            {ADAPTIVE_EMOTION_DATA.situationTitle}
          </h2>
          <p className="font-body text-base leading-[1.72] text-ink-secondary">
            {ADAPTIVE_EMOTION_DATA.situationBody}
          </p>
        </section>

        {step === "instinct" && (
          <section className="mx-auto max-w-[66ch] space-y-7">
            <p className="font-body text-[15px] font-medium text-ink">
              Before opening any messaging tool or conversational assistant, which response feels truest to your first impulse tonight?
            </p>

            <div
              role="group"
              aria-label="Unassisted nocturnal response"
              className="space-y-4"
            >
              {ADAPTIVE_EMOTION_DATA.initialInstincts.map((item) => {
                const isSelected = instinct === item;
                return (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setInstinct(item)}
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
                label="Compare response channels"
                variant="primary"
                size="lg"
                isDisabled={!instinct}
                onClick={() => setStep("channels")}
              />
              <Button
                label="Previous: Memory"
                variant="secondary"
                size="lg"
                onClick={onBackToPrevious}
              />
            </div>
          </section>
        )}

        {step === "channels" && (
          <section className="grid grid-cols-1 gap-10 lg:grid-cols-[0.86fr_1.14fr] lg:items-start">
            <div className="space-y-6">
              <p className="font-body text-sm leading-relaxed text-ink-secondary">
                Select how you navigate tonight across different conversational modes and human ties:
              </p>

              <div
                role="group"
                aria-label="Conversational response mode"
                className="space-y-5"
              >
                {ADAPTIVE_EMOTION_DATA.modes.map((mode) => {
                  const isSelected = chosenModeId === mode.id;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setChosenModeId(mode.id)}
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
                        {mode.title}
                      </div>
                      <p className="mt-1 font-body text-xs leading-relaxed text-ink-muted">
                        {mode.subtitle}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <Button
                  label="Commit relational path"
                  variant="primary"
                  size="lg"
                  onClick={() => setStep("comparison")}
                />
                <Button
                  label="Edit initial instinct"
                  variant="secondary"
                  size="lg"
                  onClick={() => setStep("instinct")}
                />
              </div>
            </div>

            {/* Editorial Transcript & Longitudinal Consequence Margin */}
            <div className="space-y-6 border-t border-rule-strong pt-6 lg:border-t-0 lg:border-l lg:border-rule lg:pt-0 lg:pl-10">
              <div className="space-y-2">
                <p className="font-body text-xs font-medium text-adaptive">
                  23:40 · Simulated exchange
                </p>
                <blockquote className="font-body text-lg italic leading-[1.6] text-ink sm:text-[20px]">
                  &ldquo;{selectedMode.simulatedReply}&rdquo;
                </blockquote>
              </div>

              <div className="space-y-4 border-t border-rule pt-5">
                <div className="space-y-1">
                  <h3 className="font-body text-xs font-semibold text-ink">
                    Immediate shift tonight
                  </h3>
                  <p className="font-body text-[15px] leading-[1.65] text-ink-secondary">
                    {selectedMode.tonightImpact}
                  </p>
                </div>

                <div className="space-y-1">
                  <h3 className="font-body text-xs font-semibold text-adaptive">
                    Weeks later
                  </h3>
                  <p className="font-body text-sm leading-[1.7] text-ink-secondary">
                    {selectedMode.threeWeekTradeOff}
                  </p>
                </div>
              </div>
            </div>
          </section>
        )}

        {step === "comparison" && (
          <section className="mx-auto max-w-[66ch] space-y-8 pt-2">
            <div className="space-y-5 border-t border-rule-strong pt-7">
              <p className="font-body text-xs font-medium text-adaptive">
                Chapter finding
              </p>
              <h3 className="font-condensed text-[30px] font-medium leading-[1.15] text-ink">
                {selectedMode.title}
              </h3>
              <p className="font-body text-base leading-[1.72] text-ink">
                You began from an unassisted impulse (&ldquo;{instinct || ADAPTIVE_EMOTION_DATA.initialInstincts[0]}&rdquo;) and chose how to mediate the aftermath. {selectedMode.tonightImpact}
              </p>
              <p className="font-body text-[15px] leading-[1.72] text-ink-secondary">
                {selectedMode.threeWeekTradeOff}
              </p>
            </div>

            <div className="space-y-2 border-l-2 border-rule-strong pl-5">
              <h4 className="font-body text-xs font-semibold text-ink">
                Regulatory boundary
              </h4>
              <p className="font-body text-sm leading-[1.7] text-ink-secondary">
                {ADAPTIVE_EMOTION_DATA.policyNote}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 border-t border-rule pt-6">
              <Button
                label="Continue to Problem-Solving"
                variant="primary"
                size="lg"
                onClick={() =>
                  onComplete({
                    initialInstinct:
                      instinct || ADAPTIVE_EMOTION_DATA.initialInstincts[0],
                    chosenModeId,
                  })
                }
              />
              <Button
                label="Compare channels again"
                variant="secondary"
                size="lg"
                onClick={() => setStep("channels")}
              />
            </div>
          </section>
        )}
      </div>
    </article>
  );
}
