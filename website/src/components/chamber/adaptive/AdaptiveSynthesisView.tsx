"use client";

import { Button } from "@astryxdesign/core/Button";
import type {
  AdaptiveDimensionId,
  AdaptiveEmotionResult,
  AdaptiveMemoryResult,
  AdaptivePerceptionResult,
  AdaptiveReasoningResult,
} from "./adaptiveScenarioData";

interface AdaptiveSynthesisViewProps {
  memoryResult: AdaptiveMemoryResult | null;
  emotionResult: AdaptiveEmotionResult | null;
  reasoningResult: AdaptiveReasoningResult | null;
  perceptionResult: AdaptivePerceptionResult | null;
  onJumpToDimension: (dim: AdaptiveDimensionId) => void;
  onBackToPrevious: () => void;
  onReturnToEntry: () => void;
  onReturnToPortals: () => void;
}

/**
 * Concluding Editorial Chapter: presents personalized findings across all four
 * cognitive chapters as a cohesive long-form essay without KPI boxes or dashboards.
 */
export function AdaptiveSynthesisView({
  memoryResult,
  emotionResult,
  reasoningResult,
  perceptionResult,
  onJumpToDimension,
  onBackToPrevious,
  onReturnToEntry,
  onReturnToPortals,
}: AdaptiveSynthesisViewProps) {
  const easierItems: string[] = [];
  const shiftItems: string[] = [];
  const strongCapabilities: string[] = [];
  const externalReliance: string[] = [];

  if (memoryResult) {
    if (memoryResult.internalCount < 4) {
      easierItems.push(
        `Indexing ${4 - memoryResult.internalCount} operational parameter(s) removed upfront encoding friction and kept routine dispatch fluent while lookup stayed active.`
      );
      shiftItems.push(
        "Memory reorganized away from verbatim memorization toward transactive routing, tracking where operational thresholds live rather than holding every string internally."
      );
    } else {
      shiftItems.push(
        "You held all four operating rules inside biological recall, declining transactive offloading despite greater upfront study effort."
      );
    }
    if (memoryResult.offlineHeldCorrect > 0) {
      strongCapabilities.push(
        `Internalized parameters survived connectivity loss intact (${memoryResult.offlineHeldCorrect} of ${memoryResult.offlineHeldTotal} recalled unaided).`
      );
    }
    if (
      memoryResult.offlineOffloadedTotal > 0 &&
      memoryResult.offlineOffloadedCorrect < memoryResult.offlineOffloadedTotal
    ) {
      externalReliance.push(
        `Parameters assigned to external lookup proved brittle when connectivity vanished (${memoryResult.offlineOffloadedCorrect} of ${memoryResult.offlineOffloadedTotal} recalled without the index).`
      );
    }
  }

  if (emotionResult) {
    if (emotionResult.chosenModeId === "sycophantic") {
      easierItems.push(
        "Face-saving reassurance offered instant midnight comfort without forcing an awkward conversation."
      );
      shiftItems.push(
        "Nocturnal regulation leaned toward effortless affirmation rather than holding unresolved social friction."
      );
      externalReliance.push(
        "Habituating to uncritical validation can make ordinary peer friction feel steeper over three weeks (Ibrahim et al., 2026)."
      );
    } else if (emotionResult.chosenModeId === "neutral_shift") {
      easierItems.push(
        "Measured, non-flattering confirmation made stance-aligned guidance feel objective and calm."
      );
      shiftItems.push(
        "Judgment absorbed neutral-toned agreement that echoed your initial framing (Sun & Wang, 2026)."
      );
      externalReliance.push(
        "Over-trusting understated AI agreement when self-doubt hits late at night."
      );
    } else if (emotionResult.chosenModeId === "regulation_peer") {
      shiftItems.push(
        "You treated the assistant as a temporary sounding board to reframe the critique before speaking face to face."
      );
      strongCapabilities.push(
        "Self-efficacy and tolerance for direct peer dialogue remained active (Wang, 2026; Li et al., 2026)."
      );
    } else {
      strongCapabilities.push(
        "Turning directly to a human confidant preserved reciprocal accountability without synthetic mediation."
      );
    }
  }

  if (reasoningResult) {
    if (reasoningResult.chosenRoleId === "operator") {
      easierItems.push(
        "Single-prompt delegation compressed drafting time and surfaced fluent administrative prose immediately."
      );
      shiftItems.push(
        "Problem-solving moved away from primary constraint design toward rapid acceptance of machine-structured text."
      );
      externalReliance.push(
        "Detecting unstated connectivity blind spots (UDISE+ 32.6% unconnected gap) and resisting convergent group homogeneity (Doshi & Hauser, 2024; Moon et al., 2025)."
      );
    } else if (reasoningResult.chosenRoleId === "evaluator") {
      easierItems.push(
        "AI scaffolding sped initial structuring while leaving final architectural trade-offs in your hands."
      );
      shiftItems.push(
        "Mental effort reorganized around prompt framing, verification, and local adaptation (Lee et al., 2025)."
      );
      strongCapabilities.push(
        reasoningResult.spottedHomogenization
          ? "Margin auditing surfaced regional offline limits and kept minority-language constraints intact."
          : "Retained final authorship over the pilot structure."
      );
      externalReliance.push(
        "Future evaluators depend on keeping supervised domain practice alive even as routine drafting compresses (Brynjolfsson, Chandar & Chen, 2025/2026; NITI Aayog)."
      );
    } else {
      strongCapabilities.push(
        "Unaided synthesis protected authentic local idioms and deep constraint reasoning from convergence."
      );
      shiftItems.push(
        "Preserved manual authoring depth while accepting tighter deadline margins against assisted teams."
      );
    }
  }

  if (perceptionResult) {
    if (perceptionResult.usedTools) {
      easierItems.push(
        "Provenance chains and follow-up verification quickly isolated out-of-context repurposing and synthetic audio."
      );
      shiftItems.push(
        "Everyday reading shifted from quick visual intuition toward verifying source chains and metadata limits."
      );
      if (perceptionResult.recognizedC2paLimit) {
        strongCapabilities.push(
          "Separated authentic C2PA origin history from factual truth (C2PA 2.5 Specification)."
        );
      } else {
        externalReliance.push(
          "Reading cryptographic origin badges as blanket confirmation of factual accuracy."
        );
      }
      if (perceptionResult.recognizedBluntLabelTrap) {
        strongCapabilities.push(
          "Evaluated a tagged civic notice on oversight merit instead of discounting it automatically (Altay & Gilardi, 2024)."
        );
      } else {
        externalReliance.push(
          "Blunt platform automation tags depressed trust even on true human-approved announcements."
        );
      }
    } else {
      shiftItems.push(
        "Navigated dispatches strictly through unassisted feed heuristics without provenance tools."
      );
      externalReliance.push(
        "Exposure to familiarity biases from repeated claims (Speckmann & Unkelbach, 2024) and near-chance unaided deepfake discernment (Diel et al., 2024)."
      );
    }
  }

  const completedCount = [
    memoryResult,
    emotionResult,
    reasoningResult,
    perceptionResult,
  ].filter(Boolean).length;

  return (
    <article className="mx-auto max-w-4xl space-y-12 pt-4 pb-16 sm:pt-8">
      {/* Strong Editorial Closing Masthead */}
      <header className="max-w-[66ch] space-y-5 border-b border-rule-strong pb-9">
        <div className="space-y-2">
          <div className="h-0.5 w-8 bg-adaptive" aria-hidden="true" />
          <p className="font-body text-[13px] font-medium text-adaptive">
            Concluding Chapter · Cognitive Reorganization Toward 2035
          </p>
        </div>

        <h1 className="text-balance font-condensed text-[40px] font-semibold leading-[1.0] tracking-[0.005em] text-ink sm:text-[54px]">
          What Remains Yours When Everything Is Assisted
        </h1>

        <p className="font-body text-lg leading-[1.65] text-ink-secondary sm:text-[19px]">
          The Adaptive Human is neither utopia nor collapse. Your choices across these four dispatches illustrate how human minds reorganize around fluent tools: trading raw memorization and unaided drafting for indexing, auditing, and channel selection.
        </p>

        <p className="border-l-2 border-rule-strong pl-4 font-body text-xs leading-relaxed text-ink-muted">
          Editorial note ({completedCount} of 4 chapters completed): This closing synthesis reflects your decisions inside the publication only and is not a cognitive evaluation or scientific assessment.
        </p>
      </header>

      {completedCount < 4 && (
        <section className="max-w-[66ch] space-y-3 border-l-2 border-adaptive/70 pl-5">
          <p className="font-body text-sm text-ink-secondary">
            Unvisited chapters remain open if you wish to test their trade-offs before returning:
          </p>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            {!memoryResult && (
              <button
                type="button"
                onClick={() => onJumpToDimension("memory")}
                className="min-h-11 whitespace-nowrap cursor-pointer border-b border-rule-strong pb-1 font-body text-xs font-medium text-ink hover:border-adaptive focus:outline-none focus-visible:ring-2 focus-visible:ring-focus"
              >
                Read Chapter I: Memory
              </button>
            )}
            {!emotionResult && (
              <button
                type="button"
                onClick={() => onJumpToDimension("emotion")}
                className="min-h-11 whitespace-nowrap cursor-pointer border-b border-rule-strong pb-1 font-body text-xs font-medium text-ink hover:border-adaptive focus:outline-none focus-visible:ring-2 focus-visible:ring-focus"
              >
                Read Chapter II: Emotion
              </button>
            )}
            {!reasoningResult && (
              <button
                type="button"
                onClick={() => onJumpToDimension("reasoning")}
                className="min-h-11 whitespace-nowrap cursor-pointer border-b border-rule-strong pb-1 font-body text-xs font-medium text-ink hover:border-adaptive focus:outline-none focus-visible:ring-2 focus-visible:ring-focus"
              >
                Read Chapter III: Problem-Solving
              </button>
            )}
            {!perceptionResult && (
              <button
                type="button"
                onClick={() => onJumpToDimension("perception")}
                className="min-h-11 whitespace-nowrap cursor-pointer border-b border-rule-strong pb-1 font-body text-xs font-medium text-ink hover:border-adaptive focus:outline-none focus-visible:ring-2 focus-visible:ring-focus"
              >
                Read Chapter IV: Perception
              </button>
            )}
          </div>
        </section>
      )}

      {/* Visitor-Specific Narrative Sections */}
      <div className="space-y-12">
        <section className="grid grid-cols-1 gap-8 border-b border-rule pb-10 md:grid-cols-2 md:gap-12">
          <div className="space-y-3">
            <h2 className="font-condensed text-[28px] font-medium text-ink">
              What Became Easier
            </h2>
            <div className="space-y-3 font-body text-[15px] leading-[1.72] text-ink sm:text-base">
              {(easierItems.length > 0
                ? easierItems
                : [
                    "Across routine work, offloading lookup, framing, and formatting frees immediate mental bandwidth while digital tools remain responsive.",
                  ]
              ).map((item, idx) => (
                <p key={idx}>{item}</p>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="font-condensed text-[28px] font-medium text-ink">
              How Your Approach to Thinking Changed
            </h2>
            <div className="space-y-3 font-body text-[15px] leading-[1.72] text-ink-secondary sm:text-base">
              {(shiftItems.length > 0
                ? shiftItems
                : [
                    "Cognition shifts from generating material from memory toward managing prompts, auditing generated drafts, and triaging information channels.",
                  ]
              ).map((item, idx) => (
                <p key={idx}>{item}</p>
              ))}
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-8 border-b border-rule pb-10 md:grid-cols-2 md:gap-12">
          <div className="space-y-3 border-l-2 border-adaptive pl-5">
            <h2 className="font-condensed text-[26px] font-medium text-ink">
              Capabilities Kept Strong
            </h2>
            <div className="space-y-3 font-body text-[15px] leading-[1.72] text-ink">
              {(strongCapabilities.length > 0
                ? strongCapabilities
                : [
                    "Independent capability holds strongest wherever you practiced unaided retrieval, audited constraints manually, or chose direct human dialogue.",
                  ]
              ).map((item, idx) => (
                <p key={idx}>{item}</p>
              ))}
            </div>
          </div>

          <div className="space-y-3 border-l-2 border-dependent/80 pl-5">
            <h2 className="font-condensed text-[26px] font-medium text-ink">
              Where External Reliance Deepened
            </h2>
            <div className="space-y-3 font-body text-[15px] leading-[1.72] text-ink-secondary">
              {(externalReliance.length > 0
                ? externalReliance
                : [
                    "Routine recall after reminder removal (Fellers & Storm, 2026) and rapid intuitive feed judgment remain vulnerable when systems are unavailable or misleading.",
                  ]
              ).map((item, idx) => (
                <p key={idx}>{item}</p>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Explicit Epistemic Separation: Evidence, Interpretation, Speculation */}
      <section className="max-w-[66ch] space-y-8">
        <h2 className="font-condensed text-[32px] font-medium text-ink">
          Evidence, Interpretation, and Possible 2035 Outcomes
        </h2>

        <div className="space-y-7 font-body text-[15px] leading-[1.75]">
          <div className="space-y-1.5 border-l-2 border-adaptive pl-5">
            <h3 className="font-body text-xs font-semibold text-adaptive">
              Established Evidence
            </h3>
            <p className="text-ink">
              Controlled field studies document specific trade-offs: AI assistance trims solo writing time (~40%, Noy &amp; Zhang, 2023) and boosts support novices (+34%, Brynjolfsson et al., 2025), yet narrows collective semantic diversity (Doshi &amp; Hauser, 2024; Moon et al., 2025). Withdrawing reminders impairs unassisted prospective recall (Fellers &amp; Storm, 2026); sycophantic validation lowers satisfaction with real human conversation over three weeks (Ibrahim et al., 2026); US payroll records show a 13 to 19 percent relative hiring slowdown for ages 22 to 25 in exposed roles (Brynjolfsson, Chandar &amp; Chen, 2025/2026); 32.6 percent of Indian schools remain unconnected (UDISE+ 2025 to 26); and C2PA 2.5 authenticates origin without verifying factual truth.
            </p>
          </div>

          <div className="space-y-1.5 border-l-2 border-rule-strong pl-5">
            <h3 className="font-body text-xs font-semibold text-ink">
              Reasonable Interpretation
            </h3>
            <p className="text-ink-secondary">
              Together, these patterns point neither toward universal cognitive ruin nor universal elevation. Instead, cognition bifurcates between trained evaluators who govern models and routine operators whose day-to-day execution leaves fewer chances to build deep internal judgment.
            </p>
          </div>

          <div className="space-y-1.5 border-l-2 border-dependent/80 pl-5">
            <h3 className="font-body text-xs font-semibold text-dependent">
              Plausible 2035 Outcomes (Speculation)
            </h3>
            <p className="text-ink-secondary">
              By 2035, societies on this trajectory achieve high individual throughput and broader vernacular voice access (such as BHASHINI DPI) alongside narrower stylistic variety and stratified unaided resilience. Expanding school connectivity, provenance literacy, and mentored evaluator pathways pushes this middle path toward <em>The Augmented Human</em>; hollowing out entry-level practice risks sliding toward <em>The Dependent Human</em>.
            </p>
          </div>
        </div>
      </section>

      <footer className="flex flex-wrap items-center gap-3 border-t border-rule pt-7">
        <Button
          label="Return to three futures"
          variant="primary"
          size="lg"
          onClick={onReturnToPortals}
        />
        <Button
          label="Return to Adaptive entry"
          variant="secondary"
          size="lg"
          onClick={onReturnToEntry}
        />
        <Button
          label="Previous: Perception"
          variant="ghost"
          size="lg"
          onClick={onBackToPrevious}
        />
      </footer>
    </article>
  );
}
