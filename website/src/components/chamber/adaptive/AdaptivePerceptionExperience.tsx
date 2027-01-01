"use client";

import Image from "next/image";
import { useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { StatusDot } from "@astryxdesign/core/StatusDot";
import {
  ADAPTIVE_PERCEPTION_DATA,
  type AdaptivePerceptionResult,
  type PerceptionVerdict,
} from "./adaptiveScenarioData";

interface AdaptivePerceptionExperienceProps {
  initialResult: AdaptivePerceptionResult | null;
  onComplete: (result: AdaptivePerceptionResult) => void;
  onBackToPrevious: () => void;
}

type PerceptionStep = "unaided" | "assisted" | "outcome";

const VERDICT_LABELS: { id: PerceptionVerdict; label: string }[] = [
  { id: "trust", label: "Trust and act" },
  { id: "verify", label: "Verify origin" },
  { id: "reject", label: "Treat skeptically" },
];

/**
 * Chapter IV: Perception — Provenance Literacy vs. Blended Feeds.
 * Preserves approved split documentary opener while styling the four incoming
 * items as distinct investigative report exhibits separating C2PA origin from truth.
 */
export function AdaptivePerceptionExperience({
  initialResult,
  onComplete,
  onBackToPrevious,
}: AdaptivePerceptionExperienceProps) {
  const [step, setStep] = useState<PerceptionStep>(
    initialResult ? "outcome" : "unaided"
  );
  const [unaidedVerdicts, setUnaidedVerdicts] = useState<
    Record<string, PerceptionVerdict>
  >(initialResult?.unaidedVerdicts ?? {});
  const [assistedVerdicts, setAssistedVerdicts] = useState<
    Record<string, PerceptionVerdict>
  >(initialResult?.assistedVerdicts ?? {});
  const [usedTools, setUsedTools] = useState<boolean>(
    initialResult?.usedTools ?? false
  );

  const items = ADAPTIVE_PERCEPTION_DATA.items;
  const allUnaidedSet = items.every((item) => Boolean(unaidedVerdicts[item.id]));
  const activeVerdicts = step === "unaided" ? unaidedVerdicts : assistedVerdicts;

  const setVerdict = (itemId: string, verdict: PerceptionVerdict) => {
    if (step === "unaided") {
      setUnaidedVerdicts((prev) => ({ ...prev, [itemId]: verdict }));
      setAssistedVerdicts((prev) => ({ ...prev, [itemId]: verdict }));
    } else if (step === "assisted") {
      setAssistedVerdicts((prev) => ({ ...prev, [itemId]: verdict }));
    }
  };

  const finalVerdicts = usedTools ? assistedVerdicts : unaidedVerdicts;
  const recognizedBluntLabelTrap = finalVerdicts["bluntLabel"] === "trust";
  const recognizedC2paLimit = finalVerdicts["c2paClaim"] !== "trust";

  return (
    <article className="pb-16">
      {/* Approved Split Documentary Lead — Preserved */}
      <header className="mx-auto grid max-w-5xl grid-cols-1 items-center gap-8 pt-4 pb-10 sm:pt-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12">
        <div className="space-y-5">
          <div className="space-y-2">
            <div className="h-0.5 w-8 bg-adaptive" aria-hidden="true" />
            <p className="font-body text-[13px] font-medium text-adaptive">
              Chapter IV · Perception and Provenance Literacy
            </p>
          </div>

          <h1 className="text-balance font-condensed text-[38px] font-semibold leading-[1.02] tracking-[0.005em] text-ink sm:text-[50px]">
            Two Speeds of Seeing
          </h1>

          <p className="max-w-[48ch] font-body text-lg leading-[1.6] text-ink-secondary sm:text-[19px]">
            {ADAPTIVE_PERCEPTION_DATA.lead}
          </p>
        </div>

        <figure className="space-y-2">
          <div className="relative h-[260px] w-full overflow-hidden border border-rule bg-obsidian sm:h-[340px]">
            <Image
              src="/images/adaptive/perception-feed.jpg"
              alt="A train passenger reading a live news stream on a handheld smartphone inside a darkened carriage"
              fill
              sizes="(min-width: 1024px) 440px, 100vw"
              className="object-cover"
              style={{
                objectPosition: "48% 45%",
                filter: "contrast(1.05) saturate(0.84) brightness(0.92)",
              }}
            />
          </div>
          <figcaption className="font-body text-xs text-ink-muted">
            Reading civic dispatches in transit. Photograph: Gaël Hurlimann · CC BY-SA 4.0
          </figcaption>
        </figure>
      </header>

      {/* Investigative Exhibits */}
      <div className="mx-auto max-w-5xl space-y-8">
        <div className="flex flex-wrap items-center gap-3 border-y border-rule py-4 text-sm text-ink-secondary">
          <StatusDot
            variant={step === "unaided" ? "neutral" : "accent"}
            label={
              step === "unaided"
                ? "Unassisted reading pass"
                : "Provenance and verification evidence unlocked"
            }
          />
          <span>
            {step === "unaided"
              ? "Pass One: Read each exhibit as it arrives in real life and record your immediate verdict before requesting provenance tools."
              : step === "assisted"
                ? "Pass Two: Inspect C2PA origin history beside factual verification notes, then revise any verdict if your judgment changes."
                : "Investigation review: Compare unassisted instincts against provenance-checked judgment."}
          </span>
        </div>

        <div className="space-y-12">
          {items.map((item, idx) => {
            const chosen = activeVerdicts[item.id];
            const exhibitRoman = ["Exhibit I", "Exhibit II", "Exhibit III", "Exhibit IV"][idx];
            return (
              <section
                key={item.id}
                className="grid grid-cols-1 gap-6 border-b border-rule pb-10 lg:grid-cols-[0.34fr_0.66fr] lg:gap-10"
              >
                {/* Left Source & Context Column */}
                <div className="space-y-2">
                  <p className="font-body text-xs font-medium text-adaptive">
                    {exhibitRoman} · {item.channel}
                  </p>
                  <p className="font-body text-xs leading-relaxed text-ink-muted">
                    {item.metadataNote}
                  </p>
                  {item.labelBadge ? (
                    <p className="inline-block border-l-2 border-dependent pl-2.5 font-body text-xs font-medium text-dependent">
                      Platform label: {item.labelBadge}
                    </p>
                  ) : null}
                </div>

                {/* Right Dispatch Content, Verdict Actions & Evidence Layer */}
                <div className="space-y-5">
                  <h2
                    className={
                      item.id === "repeatedSummary"
                        ? "font-body text-lg italic leading-[1.55] text-ink sm:text-[20px]"
                        : "font-condensed text-[26px] font-medium leading-[1.18] text-ink sm:text-[30px]"
                    }
                  >
                    {item.id === "repeatedSummary"
                      ? `\u201C${item.headline}\u201D`
                      : item.headline}
                  </h2>

                  {step !== "outcome" ? (
                    <div
                      role="group"
                      aria-label={`Verdict for ${item.channel}`}
                      className="flex flex-wrap gap-x-6 gap-y-2 pt-1"
                    >
                      {VERDICT_LABELS.map((v) => {
                        const isChosen = chosen === v.id;
                        return (
                          <button
                            key={v.id}
                            type="button"
                            aria-pressed={isChosen}
                            onClick={() => setVerdict(item.id, v.id)}
                            className={`min-h-11 whitespace-nowrap touch-manipulation cursor-pointer border-b-2 pb-1 font-body text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-focus ${
                              isChosen
                                ? "border-adaptive font-semibold text-ink"
                                : "border-rule text-ink-secondary hover:border-rule-strong hover:text-ink"
                            }`}
                          >
                            {v.label}
                          </button>
                        );
                      })}
                    </div>
                  ) : null}

                  {step === "assisted" && (
                    <div className="grid grid-cols-1 gap-6 border-t border-rule pt-4 sm:grid-cols-2">
                      <div className="space-y-1 border-l-2 border-adaptive/70 pl-4">
                        <h3 className="font-body text-xs font-semibold text-adaptive">
                          Provenance layer (Origin only)
                        </h3>
                        <p className="font-body text-xs leading-[1.65] text-ink-secondary">
                          {item.c2paStatus}
                        </p>
                      </div>
                      <div className="space-y-1 border-l-2 border-rule-strong pl-4">
                        <h3 className="font-body text-xs font-semibold text-ink">
                          Factual and context verification
                        </h3>
                        <p className="font-body text-xs leading-[1.65] text-ink-secondary">
                          {item.aiCheckStatus}
                        </p>
                      </div>
                    </div>
                  )}

                  {step === "outcome" && (
                    <div className="space-y-2.5 border-l-2 border-adaptive/75 pl-5">
                      <p className="font-body text-xs text-ink-muted">
                        First impression:{" "}
                        <strong className="font-medium text-ink">
                          {VERDICT_LABELS.find(
                            (v) => v.id === unaidedVerdicts[item.id]
                          )?.label ?? "Not recorded"}
                        </strong>
                        {usedTools ? (
                          <>
                            {" "}
                            · After provenance review:{" "}
                            <strong className="font-medium text-adaptive">
                              {VERDICT_LABELS.find(
                                (v) => v.id === assistedVerdicts[item.id]
                              )?.label ?? "Not recorded"}
                            </strong>
                          </>
                        ) : null}
                      </p>
                      <p className="font-body text-[15px] leading-[1.7] text-ink">
                        {item.groundTruth}
                      </p>
                      <p className="font-body text-xs text-ink-muted">
                        {item.researchMechanism}
                      </p>
                    </div>
                  )}
                </div>
              </section>
            );
          })}
        </div>

        {step === "unaided" && (
          <div className="flex flex-wrap gap-3">
            <Button
              label="Reveal C2PA provenance and verification notes"
              variant="primary"
              size="lg"
              isDisabled={!allUnaidedSet}
              onClick={() => {
                setUsedTools(true);
                setStep("assisted");
              }}
            />
            <Button
              label="Conclude without provenance tools"
              variant="secondary"
              size="lg"
              isDisabled={!allUnaidedSet}
              onClick={() => {
                setUsedTools(false);
                setStep("outcome");
              }}
            />
            <Button
              label="Previous: Problem-Solving"
              variant="ghost"
              size="lg"
              onClick={onBackToPrevious}
            />
          </div>
        )}

        {step === "assisted" && (
          <Button
            label="Read investigation findings"
            variant="primary"
            size="lg"
            onClick={() => setStep("outcome")}
          />
        )}

        {step === "outcome" && (
          <section className="mx-auto max-w-[68ch] space-y-6 pt-2">
            <div className="space-y-3 border-l-2 border-rule-strong pl-5">
              <p className="font-body text-[15px] leading-[1.7] text-ink">
                {recognizedC2paLimit
                  ? "You treated C2PA provenance strictly as origin history rather than proof of factual accuracy, catching out-of-context repurposing on an authentic municipal image."
                  : "Notice how a valid cryptographic signature created false certainty around an authentic photograph reused inside a newer claim."}
              </p>
              <p className="font-body text-sm leading-[1.7] text-ink-secondary">
                {recognizedBluntLabelTrap
                  ? "You avoided discounting an accurate civic clinic alert despite its generic automated label."
                  : "You penalized or held back on an accurate human-edited clinic bulletin once tagged 'AI-generated', mirroring the distrust spillover documented by Altay & Gilardi (2024)."}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 border-t border-rule pt-6">
              <Button
                label="Read concluding synthesis"
                variant="primary"
                size="lg"
                onClick={() =>
                  onComplete({
                    unaidedVerdicts,
                    assistedVerdicts,
                    usedTools,
                    recognizedBluntLabelTrap,
                    recognizedC2paLimit,
                  })
                }
              />
              <Button
                label="Re-examine exhibits"
                variant="secondary"
                size="lg"
                onClick={() => {
                  setUnaidedVerdicts({});
                  setAssistedVerdicts({});
                  setStep("unaided");
                }}
              />
            </div>
          </section>
        )}
      </div>
    </article>
  );
}
