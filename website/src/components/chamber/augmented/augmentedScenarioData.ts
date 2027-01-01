export type AugmentedStage =
  | "intro"
  | "memory"
  | "reasoning"
  | "perception"
  | "reflection";

export interface MemoryPromptItem {
  id: "threshold" | "safeguard" | "errorRate";
  label: string;
  fact: string;
  options: readonly string[];
  correctIndex: number;
  aiHint: string;
  aiAuditNote: string;
}

export interface ReasoningOption {
  id: "unrestricted" | "scaffolded" | "prohibition";
  title: string;
  summary: string;
  aiCounterperspective: string;
  consequence2035: string;
}

export interface PerceptionZone {
  id: "provenance" | "shadow" | "sensor" | "watermark";
  label: string;
  regionHint: string;
  xPct: number;
  yPct: number;
  wPct: number;
  hPct: number;
  isActualAnomaly: boolean;
  aiSuggested: boolean;
  aiFlagText: string;
  truthExplanation: string;
}

export const AUGMENTED_PREMISE = {
  title: "Augmented Human",
  premise:
    "Guardrails and thoughtful AI integration preserve human judgment while strengthening cognitive capabilities.",
  context:
    "Step through three short cognitive tasks built around attempt-first recall, contested judgment, and visual scrutiny. Notice where AI sharpens your work—and where unchecked reliance quietly misleads.",
} as const;

export const MEMORY_SCENARIO = {
  title: "Memory — Independent Recall",
  subtitle: "Retain the protocol before requesting AI verification.",
  briefTitle: "Field Protocol 2035-A · Cognitive Guardrail Standard",
  briefSummary:
    "In an augmented classroom, students attempt unaided solutions before requesting AI feedback. Read the three documented empirical rules carefully before starting recall:",
  briefPoints: [
    "In Bastani et al. (2025, PNAS), nearly 1,000 high-school math students given unrestricted GPT-4 scored 17% lower once AI was removed, compared to no-AI controls.",
    "Pardos & Bhandari (2024, PLOS ONE, N = 274) found 32% of raw ChatGPT learning hints failed quality checks before self-consistency filtering.",
    "Karpicke & Roediger (2007) demonstrated that active retrieval attempt—not passive re-reading—is the mechanism that strengthens durable long-term recall.",
  ],
  items: [
    {
      id: "threshold",
      label: "Unaided removal outcome (Bastani et al., 2025)",
      fact: "-17% lower unaided scores after unrestricted GPT-4 practice",
      options: [
        "+17% higher unaided transfer",
        "No change once AI was removed",
        "-17% lower unaided scores",
      ],
      correctIndex: 2,
      aiHint:
        "Check whether effortless practice translates into unaided exam transfer—unrestricted answers bypassed retrieval struggle.",
      aiAuditNote:
        "Verified against Bastani et al. (2025): unrestricted GPT-4 lifted assisted practice (+48%) but reduced subsequent unaided exam performance by 17%, whereas a hint-based tutor preserved unaided transfer.",
    },
    {
      id: "errorRate",
      label: "Raw AI hint failure share (Pardos & Bhandari, 2024)",
      fact: "32% of raw generated hints failed quality checks",
      options: [
        "4% raw failure rate",
        "32% raw failure rate",
        "0% after single-prompt generation",
      ],
      correctIndex: 1,
      aiHint:
        "Even helpful pedagogical models frequently fail quality validation before verification steps filter weak hints.",
      aiAuditNote:
        "Verified against Pardos & Bhandari (2024, N = 274): 32% of raw ChatGPT hints failed quality checks before filtering (with 13% remaining error even in statistics).",
    },
    {
      id: "safeguard",
      label: "Durable retention mechanism (Karpicke & Roediger, 2007)",
      fact: "Active unaided retrieval strengthens delayed recall",
      options: [
        "Passive re-reading with instant summaries",
        "Saving bookmarks for future lookup",
        "Active retrieval before checking external aids",
      ],
      correctIndex: 2,
      aiHint:
        "Distinguish remembering *where* a system stores facts (transactive lookup) from forcing your own memory trace first.",
      aiAuditNote:
        "Active recall (Karpicke & Roediger, 2007; Rowland, 2014) builds internal memory pathways; knowing where to look up a fact disappears when tools fail or confidence tricks you.",
    },
  ] satisfies readonly MemoryPromptItem[],
  evidenceTag:
    "[EVIDENCE] Bastani et al. (2025, high-school math); Pardos & Bhandari (2024, N = 274); Karpicke & Roediger (2007). Multi-year general population effects by 2035 remain [SPECULATION].",
} as const;

export const REASONING_SCENARIO = {
  title: "Reasoning — Human Judgment",
  subtitle: "Form an independent view, stress-test it against AI analysis, then decide.",
  dilemmaTitle: "2035 District Policy Review · AI Study Infrastructure",
  dilemmaContext:
    "A regional public university faces a 28% drop in freshman problem-solving pass rates after students rely heavily on external answer bots. Faculty capacity is stretched thin. You must select the policy for next term:",
  options: [
    {
      id: "unrestricted",
      title: "Deploy an unrestricted 24/7 AI solution assistant",
      summary:
        "Optimize immediate assignment completion and relieve faculty grading bottlenecks with direct worked answers.",
      aiCounterperspective:
        "Counter-evidence: Bastani et al. (2025) and Barcaui (2025, N = 120, 45-day test) warn that direct answers inflate short-term output while hurting delayed unaided retention (57.5% vs. 68.5%).",
      consequence2035:
        "[SIMULATED 2035 OUTCOME] Assignment throughput rises, yet unassisted exam readiness thins out and instructors lose visibility into who understands core concepts.",
    },
    {
      id: "scaffolded",
      title: "Require attempt-first submissions with hint-only AI + human review",
      summary:
        "Students submit an initial unaided rationale before receiving constrained Socratic hints; instructors audit unaided transfer checkpoints.",
      aiCounterperspective:
        "Counter-evidence: Noraset et al. (2026, N = 42) observed students attempting prompt-injection shortcuts around constrained tutors, and Pardos & Bhandari (2024) noted 32% raw hint errors—so guardrails require active maintenance and human checkpoints.",
      consequence2035:
        "[SIMULATED 2035 OUTCOME] Students practice framing problems independently, AI stress-tests weak steps, and faculty focus scarce human mentoring where reasoning breaks down.",
    },
    {
      id: "prohibition",
      title: "Ban all AI study tools and revert strictly to closed-book assessments",
      summary:
        "Eliminate automated aids entirely inside coursework to protect traditional recall skills.",
      aiCounterperspective:
        "Counter-evidence: Kestin et al. (2025) and Brynjolfsson et al. (2025) found well-structured AI boosted novice gains when paired with clear pedagogy, while blanket bans push usage underground into unregulated commercial bots.",
      consequence2035:
        "[SIMULATED 2035 OUTCOME] In-room baseline integrity stabilizes, yet students lose guided training in auditing and verifying AI output in future workplaces (Lee et al., 2025).",
    },
  ] satisfies readonly ReasoningOption[],
  aiBiasedRecommendation: {
    recommendedId: "unrestricted" as const,
    pitch:
      "AI System Advisory (Efficiency Priority): Select unrestricted 24/7 AI solutions. Projected grading workload drops 44% and assignment completion speeds rise immediately—minimizing near-term administrative friction.",
    warningNote:
      "Notice the bias: Klingbeil et al. (2024) showed people disproportionately defer to advice labeled as AI even when it conflicts with context, and Lee et al. (2025, 319 workers) linked high blind AI trust to lower critical scrutiny.",
  },
  evidenceTag:
    "[EVIDENCE] Klingbeil et al. (2024); Lee et al. (2025, N = 319); Bastani et al. (2025); Noraset et al. (2026, N = 42). 2035 policy outcomes are [SPECULATION].",
} as const;

export const PERCEPTION_SCENARIO = {
  title: "Perception — Human Observation",
  subtitle:
    "Inspect the visual civic dispatch yourself before requesting AI interpretation—then decide what to trust.",
  dispatchTitle: "2035 Civic Reservoir Inspection · Visual Feed Frame #408",
  dispatchContext:
    "An urgent public alert claims Reservoir Gate 4 shows structural flood overflow at 14:20. Examine the four inspection markers on the dispatch directly and flag every genuine anomaly you spot before optionally requesting AI review.",
  zones: [
    {
      id: "provenance",
      label: "Provenance Chain",
      regionHint: "Signed metadata badge",
      xPct: 65.5,
      yPct: 4.8,
      wPct: 32,
      hPct: 12.2,
      isActualAnomaly: true,
      aiSuggested: true,
      aiFlagText:
        "AI flagged: Cryptographic C2PA signature belongs to an anonymous social re-encoder, NOT the municipal sensor authority.",
      truthExplanation:
        "Genuine anomaly: Per C2PA 2.5 (V9), a valid cryptographic signature only verifies who last re-saved a file—never that the underlying flood claim is authentic.",
    },
    {
      id: "shadow",
      label: "Spillway Lighting Angle",
      regionHint: "Concrete buttress shadow",
      xPct: 6.5,
      yPct: 56.5,
      wPct: 28.5,
      hPct: 14.5,
      isActualAnomaly: true,
      aiSuggested: false,
      aiFlagText:
        "AI missed this spatial detail when summarizing the scene.",
      truthExplanation:
        "Genuine anomaly: The buttress shadow points west at 14:20 (morning solar angle), conflicting with the afternoon timestamp.",
    },
    {
      id: "sensor",
      label: "Intake Valve Telemetry",
      regionHint: "Primary sensor overlay",
      xPct: 3.0,
      yPct: 80.5,
      wPct: 31.5,
      hPct: 13.0,
      isActualAnomaly: false,
      aiSuggested: true,
      aiFlagText:
        "AI false alarm: Flagged 'Gate-04 Nominal' text as probable OCR fabrication.",
      truthExplanation:
        "AI false positive (grounded in Gonzalez Penuela et al., 2026: 22.2% AI follow-up errors): The gauge actually reads consistently with authentic maintenance calibration logs.",
    },
    {
      id: "watermark",
      label: "Horizon Masonry Seam",
      regionHint: "Right concrete abutment",
      xPct: 64.2,
      yPct: 34.5,
      wPct: 15.5,
      hPct: 26.5,
      isActualAnomaly: true,
      aiSuggested: true,
      aiFlagText:
        "AI flagged: Discontinuous concrete expansion seam consistent with spliced imagery.",
      truthExplanation:
        "Genuine anomaly: The spliced concrete joint aligns poorly across the spillway wall, matching the false-provenance chain.",
    },
  ] satisfies readonly PerceptionZone[],
  evidenceTag:
    "[EVIDENCE] Diel et al. (2024, 56 papers: 55.54% unaided deepfake detection vs ~65.14% aided); C2PA 2.5 Spec (2026); Gonzalez Penuela et al. (2026, N = 20: 22.2% incorrect follow-up answers).",
} as const;
