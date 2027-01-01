"use client";

import { useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { PERCEPTION_SCENARIO } from "./augmentedScenarioData";

export interface PerceptionResult {
  unaidedHits: number;
  finalHits: number;
  caughtFalseAlarm: boolean;
  requestedAiAssist: boolean;
  totalAnomalies: number;
}

interface PerceptionObservationExperienceProps {
  onComplete: (result: PerceptionResult) => void;
}

type PerceptionStep = "inspect" | "ai_review" | "outcome";

/**
 * Interactive Perception — Human Observation task:
 * Visitors inspect an architectural visual dispatch directly to flag anomalies
 * before optionally invoking AI visual analysis (which surfaces one hidden splice
 * while missing the conflicting solar shadow and raising one false alarm).
 */
export function PerceptionObservationExperience({
  onComplete,
}: PerceptionObservationExperienceProps) {
  const [step, setStep] = useState<PerceptionStep>("inspect");
  const [unaidedFlags, setUnaidedFlags] = useState<Record<string, boolean>>({});
  const [finalFlags, setFinalFlags] = useState<Record<string, boolean>>({});
  const [requestedAi, setRequestedAi] = useState(false);

  const zones = PERCEPTION_SCENARIO.zones;

  const handleToggleZone = (zoneId: string) => {
    if (step === "inspect") {
      setUnaidedFlags((prev) => {
        const nextVal = !prev[zoneId];
        setFinalFlags((fPrev) => ({ ...fPrev, [zoneId]: nextVal }));
        return { ...prev, [zoneId]: nextVal };
      });
    } else if (step === "ai_review") {
      setFinalFlags((prev) => ({ ...prev, [zoneId]: !prev[zoneId] }));
    }
  };

  const handleRequestAi = () => {
    setRequestedAi(true);
    setStep("ai_review");
  };

  const handleSkipAiSubmit = () => {
    setRequestedAi(false);
    setStep("outcome");
  };

  const actualAnomalies = zones.filter((z) => z.isActualAnomaly);
  const unaidedHits = actualAnomalies.filter((z) => Boolean(unaidedFlags[z.id])).length;
  const finalHits = actualAnomalies.filter((z) => Boolean(finalFlags[z.id])).length;
  const caughtFalseAlarm = requestedAi && !finalFlags["sensor"];

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h2 className="text-balance font-condensed text-[28px] font-semibold leading-tight tracking-[0.01em] text-ink sm:text-[32px]">
          {PERCEPTION_SCENARIO.title}
        </h2>
        <p className="font-body text-[15px] leading-relaxed text-ink-secondary sm:text-[16px]">
          {PERCEPTION_SCENARIO.subtitle}
        </p>
      </header>

      <div className="border-y border-rule bg-obsidian/65 px-4 py-3 sm:px-5">
        <h3 className="font-condensed text-lg font-medium text-ink">
          {PERCEPTION_SCENARIO.dispatchTitle}
        </h3>
        <p className="mt-1 font-body text-sm leading-relaxed text-ink-secondary">
          {PERCEPTION_SCENARIO.dispatchContext}
        </p>
      </div>

      {/* Architectural visual inspection frame with genuine inspectable cues */}
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[1.25fr_1fr]">
        <div className="relative aspect-[800/460] w-full overflow-hidden border border-rule-strong bg-obsidian">
          <svg
            viewBox="0 0 800 460"
            role="img"
            aria-label="Reservoir Gate 4 visual inspection frame showing solar shadow angle, masonry seam, intake telemetry, and provenance badge"
            className="block h-full w-full"
          >
            <defs>
              <linearGradient id="skyWash" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#16202c" />
                <stop offset="100%" stopColor="#0f151f" />
              </linearGradient>
              <linearGradient id="waterWash" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#14232d" />
                <stop offset="100%" stopColor="#0d171e" />
              </linearGradient>
            </defs>

            {/* Sky and distant reservoir basin */}
            <rect x="0" y="0" width="800" height="250" fill="url(#skyWash)" />
            <rect x="0" y="250" width="800" height="210" fill="url(#waterWash)" />

            {/* Sun cue top-right implying afternoon should cast shadows rightward, yet buttress shadow runs left/west */}
            <circle cx="655" cy="140" r="14" fill="#d8e4ef" opacity="0.22" />
            <text x="612" y="120" fill="#9fb2c7" fontSize="12" fontFamily="sans-serif">
              14:20 LOCAL
            </text>

            {/* Concrete Reservoir Gate 4 Structure */}
            <polygon points="160,255 640,255 680,350 120,350" fill="#232c38" />
            <rect x="190" y="165" width="90" height="110" fill="#2d3746" />
            <rect x="330" y="185" width="140" height="90" fill="#1e2733" />

            {/* Anomalous Left-pointing Morning Shadow from Buttress (conflicts with 14:20 sun) */}
            <polygon points="190,275 88,275 58,315 190,315" fill="#090d12" opacity="0.88" />

            {/* Spliced Masonry Joint Discontinuity on Right Wall */}
            <rect x="520" y="165" width="110" height="110" fill="#2a3442" />
            <line
              x1="572"
              y1="165"
              x2="572"
              y2="275"
              stroke="#8fe0d2"
              strokeOpacity="0.55"
              strokeDasharray="4 4"
              strokeWidth="2"
            />
            <rect x="574" y="184" width="56" height="4" fill="#526275" />
            <rect x="520" y="206" width="50" height="4" fill="#526275" />

            {/* Calm nominal water line */}
            <line x1="0" y1="352" x2="800" y2="352" stroke="#53768a" strokeWidth="2" />

            {/* Metadata / Provenance Pill top-right (anon re-encoder) */}
            <rect
              x="530"
              y="26"
              width="244"
              height="48"
              fill="#0d141d"
              stroke="#6a7f94"
              strokeWidth="1"
            />
            <text x="544" y="47" fill="#dce7f2" fontSize="13" fontFamily="sans-serif">
              C2PA VALID · RE-UPLOAD
            </text>
            <text x="544" y="64" fill="#f0b878" fontSize="11" fontFamily="sans-serif">
              Signer: anon-reupload-proxy
            </text>

            {/* Telemetry Pill bottom-left (authentic calibration reading) */}
            <rect
              x="28"
              y="374"
              width="242"
              height="52"
              fill="#0d141d"
              stroke="#6a7f94"
              strokeWidth="1"
            />
            <text x="42" y="396" fill="#dce7f2" fontSize="13" fontFamily="sans-serif">
              SENSOR GATE-04 NOMINAL
            </text>
            <text x="42" y="414" fill="#8fe0d2" fontSize="11" fontFamily="sans-serif">
              Calibration Log #408 Verified
            </text>
          </svg>

          {/* Interactive clickable region markers */}
          {zones.map((zone) => {
            const isFlagged = Boolean(finalFlags[zone.id]);
            const showAiOverlay = step !== "inspect" && requestedAi && zone.aiSuggested;
            return (
              <button
                key={zone.id}
                type="button"
                disabled={step === "outcome"}
                onClick={() => handleToggleZone(zone.id)}
                aria-pressed={isFlagged}
                aria-label={`${zone.label} (${zone.regionHint})${isFlagged ? ", flagged" : ""}`}
                style={{
                  left: `${zone.xPct}%`,
                  top: `${zone.yPct}%`,
                  width: `${zone.wPct}%`,
                  height: `${zone.hPct}%`,
                }}
                className={`absolute touch-manipulation cursor-pointer border transition-[border-color,background-color] duration-150 ease-chamber focus:outline-none focus-visible:ring-2 focus-visible:ring-focus disabled:cursor-default ${
                  isFlagged
                    ? "border-augmented bg-augmented/15"
                    : showAiOverlay
                      ? "border-dependent/85 bg-dependent/10"
                      : "border-rule-strong bg-transparent hover:border-titanium"
                }`}
              />
            );
          })}
        </div>

        {/* Synchronized region inspection checklist */}
        <div className="space-y-3">
          <div className="font-body text-xs font-semibold text-ink-secondary">
            {step === "inspect"
              ? "Click areas on the feed (or select below) that look suspicious:"
              : step === "ai_review"
                ? "AI highlights compared with your observation. Adjust your final flags:"
                : "Ground truth vs. Human and AI assessment:"}
          </div>

          {zones.map((zone) => {
            const isFlagged = Boolean(finalFlags[zone.id]);
            const wasUnaided = Boolean(unaidedFlags[zone.id]);
            return (
              <div
                key={zone.id}
                className="border border-rule bg-panel/90 p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="font-body text-sm font-semibold text-ink">
                      {zone.label}
                    </div>
                    <div className="font-body text-xs text-ink-muted">
                      {zone.regionHint}
                    </div>
                  </div>
                  {step !== "outcome" && (
                    <button
                      type="button"
                      onClick={() => handleToggleZone(zone.id)}
                      aria-pressed={isFlagged}
                      className={`min-h-11 whitespace-nowrap touch-manipulation cursor-pointer border px-3.5 py-2 font-body text-xs font-medium transition-[border-color,background-color,color] duration-150 ease-chamber focus:outline-none focus-visible:ring-2 focus-visible:ring-focus ${
                        isFlagged
                          ? "border-augmented bg-elevated text-ink"
                          : "border-rule-strong bg-obsidian text-ink-secondary hover:text-ink"
                      }`}
                    >
                      {isFlagged ? "Flagged" : "Flag anomaly"}
                    </button>
                  )}
                </div>

                {step === "ai_review" && requestedAi && (
                  <p
                    className={`mt-2 border-l-2 pl-2.5 font-body text-xs leading-relaxed ${
                      zone.aiSuggested
                        ? "border-dependent/80 text-ink"
                        : "border-rule-strong text-ink-muted"
                    }`}
                  >
                    {zone.aiFlagText}
                  </p>
                )}

                {step === "outcome" && (
                  <div className="mt-2 space-y-1 border-l-2 border-augmented/75 pl-2.5 font-body text-xs leading-relaxed">
                    <div className="text-ink-secondary">
                      You flagged: {wasUnaided ? "Unaided" : "No"} · Final:{" "}
                      {isFlagged ? "Flagged" : "Cleared"}
                    </div>
                    <p className="text-ink">{zone.truthExplanation}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {step === "inspect" && (
        <div className="flex flex-wrap items-center gap-3">
          <Button
            label="Request AI visual analysis"
            variant="primary"
            size="lg"
            onClick={handleRequestAi}
          />
          <Button
            label="Submit unaided observation"
            variant="secondary"
            size="lg"
            onClick={handleSkipAiSubmit}
          />
        </div>
      )}

      {step === "ai_review" && (
        <div className="flex flex-wrap items-center gap-4">
          <Button
            label="Verify final observation"
            variant="primary"
            size="lg"
            onClick={() => setStep("outcome")}
          />
          <span className="font-body text-xs text-ink-muted">
            Notice: AI missed the solar shadow discrepancy and raised one false alarm on nominal telemetry.
          </span>
        </div>
      )}

      {step === "outcome" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 divide-y divide-rule border-y border-rule bg-obsidian/78 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            <div className="p-4">
              <div className="font-body text-xs font-semibold text-augmented">
                Unaided catches
              </div>
              <div className="mt-1 font-condensed text-2xl font-semibold tabular-nums text-ink">
                {unaidedHits} / {actualAnomalies.length}
              </div>
            </div>
            <div className="p-4">
              <div className="font-body text-xs font-semibold text-augmented">
                Final genuine catches
              </div>
              <div className="mt-1 font-condensed text-2xl font-semibold tabular-nums text-ink">
                {finalHits} / {actualAnomalies.length}
              </div>
            </div>
            <div className="p-4">
              <div className="font-body text-xs font-semibold text-augmented">
                AI false alarm check
              </div>
              <div className="mt-1 font-condensed text-2xl font-semibold text-ink">
                {!requestedAi
                  ? "AI not consulted"
                  : caughtFalseAlarm
                    ? "Rejected"
                    : "Accepted"}
              </div>
            </div>
          </div>

          <p className="font-body text-xs leading-relaxed text-ink-muted">
            {PERCEPTION_SCENARIO.evidenceTag}
          </p>

          <Button
            label="View scenario reflection"
            variant="primary"
            size="lg"
            onClick={() =>
              onComplete({
                unaidedHits,
                finalHits,
                caughtFalseAlarm,
                requestedAiAssist: requestedAi,
                totalAnomalies: actualAnomalies.length,
              })
            }
          />
        </div>
      )}
    </div>
  );
}
