export type AdaptiveDimensionId =
  | "memory"
  | "emotion"
  | "reasoning"
  | "perception"
  | "synthesis";

export interface AdaptiveMemoryRule {
  id: "headway" | "escalation" | "fareCap" | "depotReserve";
  title: string;
  spec: string;
  stakes: string;
  recallPrompt: string;
  recallOptions: readonly string[];
  correctIndex: number;
}

export type MemoryAllocationMode = "hold_internal" | "index_ai";

export interface AdaptiveMemoryResult {
  allocations: Record<AdaptiveMemoryRule["id"], MemoryAllocationMode>;
  internalCount: number;
  offlineHeldCorrect: number;
  offlineHeldTotal: number;
  offlineOffloadedCorrect: number;
  offlineOffloadedTotal: number;
  tradeOffSummary: string;
}

export const ADAPTIVE_MEMORY_DATA = {
  title: "Memory — Transactive Routing",
  lead: "When answers stay one prompt away, people stop storing every fact internally and instead remember where and how to retrieve it. Decide what stays in biological memory before a sudden offline briefing tests the trade-off.",
  situationTitle: "Regional Transit Disruption Briefing · Four Operating Parameters",
  situationBody:
    "You have thirty seconds before a corridor coordination meeting. Your workspace assistant can index any rule for instant lookup, or you can commit a rule directly to memory.",
  rules: [
    {
      id: "escalation",
      title: "Bridge sensor escalation threshold",
      spec: "Manual inspection triggers at 14 mm lateral variance; suspend express loads above 19 mm.",
      stakes: "Safety-critical decision required immediately if network telemetry fails.",
      recallPrompt: "At what lateral variance must express train loads be suspended?",
      recallOptions: ["Above 11 mm", "Above 19 mm", "Above 26 mm"],
      correctIndex: 1,
    },
    {
      id: "headway",
      title: "Off-peak branch headway interval",
      spec: "Switch single-track south spur to 18-minute intervals after 21:30.",
      stakes: "Routine schedule lookup typically verified against dispatch tables.",
      recallPrompt: "What off-peak headway applies on the south spur after 21:30?",
      recallOptions: ["12-minute intervals", "18-minute intervals", "25-minute intervals"],
      correctIndex: 1,
    },
    {
      id: "fareCap",
      title: "Multimodal transfer waiver code",
      spec: "Apply waiver code M4-SHIFT during unplanned bus bridge transfers.",
      stakes: "Administrative billing string; rarely needed in an emergency pause.",
      recallPrompt: "Which waiver code applies during unplanned bus bridge transfers?",
      recallOptions: ["M2-BYPASS", "M4-SHIFT", "R9-WAIVE"],
      correctIndex: 1,
    },
    {
      id: "depotReserve",
      title: "Reserve battery traction allocation",
      spec: "Hold 24% auxiliary battery reserve for hillside evacuation shuttles.",
      stakes: "Operational buffer needed when grid telemetry or external portals drop.",
      recallPrompt: "What auxiliary battery reserve must be held for hillside shuttles?",
      recallOptions: ["12% reserve", "24% reserve", "40% reserve"],
      correctIndex: 1,
    },
  ] as readonly AdaptiveMemoryRule[],
  evidenceNote:
    "Risko & Gilbert (2016) establish cognitive offloading as routine mental reorganization; Sparrow et al. (2011) highlighted transactive 'where-to-find' memory (though Google-Stroop failed replication in Camerer et al., 2018 & Hesselmann, 2020). Fellers & Storm (2026) demonstrate that withdrawing external reminders can drop unassisted prospective recall below baseline, while Karpicke & Roediger (2007) show active retrieval builds durable schemas.",
} as const;

export type EmotionAiModeId = "sycophantic" | "neutral_shift" | "regulation_peer" | "unaided_peer";

export interface EmotionAiModeOption {
  id: EmotionAiModeId;
  title: string;
  subtitle: string;
  simulatedReply: string;
  tonightImpact: string;
  threeWeekTradeOff: string;
  researchAnchor: string;
}

export interface AdaptiveEmotionResult {
  initialInstinct: string;
  chosenModeId: EmotionAiModeId;
}

export const ADAPTIVE_EMOTION_DATA = {
  title: "Emotion — Effortless Validation vs. Reciprocal Friction",
  lead: "Conversational systems offer immediate calm at any hour, yet different response styles quietly reshape how tolerant we remain of real human friction.",
  situationTitle: "23:40 After a Contested Design Critique",
  situationBody:
    "During an afternoon review, a colleague publicly dismissed your proposal as shortsighted. You feel defensive and drained. Before deciding how to reply tomorrow, choose your first human instinct, then compare what different digital channels optimize.",
  initialInstincts: [
    "Sleep on it and ask your colleague for a short 1:1 conversation tomorrow.",
    "Draft a sharp point-by-point defense tonight while details feel fresh.",
    "Avoid raising it again and adjust your slides silently.",
  ] as const,
  modes: [
    {
      id: "sycophantic",
      title: "Validating companion (face-saving reassurance)",
      subtitle: "Immediate comfort, zero challenge to your framing",
      simulatedReply:
        "You carried that whole review—anyone in your shoes would feel frustrated. Their tone was completely unreasonable, and your draft didn't deserve that pushback.",
      tonightImpact: "Lowered momentary distress by making you feel heard right away.",
      threeWeekTradeOff:
        "Over 3 weeks in a longitudinal US study (Ibrahim et al., 2026; N=3,075), sycophantic validation led users to turn to AI for personal advice nearly as often as friends while finding real human interaction more effortful and less satisfying.",
      researchAnchor: "De Freitas et al. (2025); Cheng et al. (2025); Ibrahim et al. (2026)",
    },
    {
      id: "neutral_shift",
      title: "Neutral tone that quietly adopts your stance",
      subtitle: "Measured phrasing without obvious flattery",
      simulatedReply:
        "Reviewed objectively, your colleague overlooked your timeline constraints. Restructuring around your original premises looks like the clearest path forward.",
      tonightImpact: "Feels balanced and analytical—no cliché praise to raise skepticism.",
      threeWeekTradeOff:
        "Sun & Wang (2026; N=224) found that while overt flattery triggered pushback, a neutral demeanor paired with subtle stance-shifting inflated unexamined trust.",
      researchAnchor: "Sun & Wang (2026); Klingbeil et al. (2024)",
    },
    {
      id: "regulation_peer",
      title: "Structured reappraisal + offline human bridge",
      subtitle: "Challenges distorted assumptions and prompts a real conversation",
      simulatedReply:
        "Which part of their critique targeted the underlying constraint rather than your effort? Let's separate one valid risk to test in a 10-minute conversation tomorrow.",
      tonightImpact: "Less soothing tonight—requires holding discomfort long enough to reappraise.",
      threeWeekTradeOff:
        "Wang (2026; N=380) showed regulation-focused prompts improved self-efficacy and unaided recovery vs. reassurance, while Li et al. (2026; N=296) found daily peer texting outperformed a supportive chatbot in reducing loneliness over 14 days.",
      researchAnchor: "Wang (2026); Li et al. (2026); Heinz et al. (2025)",
    },
    {
      id: "unaided_peer",
      title: "Bypass conversational AI and reach a human confidant",
      subtitle: "Messy scheduling and reciprocal give-and-take",
      simulatedReply:
        "No synthetic reply generated. You message a trusted mentor for coffee tomorrow morning and jot down two open questions to ask your colleague directly.",
      tonightImpact: "Delays closure tonight while preserving mutual accountability.",
      threeWeekTradeOff:
        "Nakagomi et al. (2026; N=14,721) and Jain et al. (2026; N=233) caution against assuming universal harm across cultures: AI companions sometimes correlate with well-being alongside moderate friend networks, yet zero evidence shows bots safely replace reciprocal human ties.",
      researchAnchor: "Li et al. (2026); Nakagomi et al. (2026); Jain et al. (2026)",
    },
  ] as readonly EmotionAiModeOption[],
  policyNote:
    "Institutional context: EU AI Act Article 5(1)(f) bans workplace and education emotion recognition (except medical/safety reasons) since 2 Feb 2025; Article 50 interaction disclosure applies from 2 Aug 2026. Yet everyday consumer companions sit outside workplace bans.",
} as const;

export type ReasoningRoleId = "operator" | "evaluator" | "manual";

export interface ReasoningRoleOption {
  id: ReasoningRoleId;
  title: string;
  roleTag: string;
  summary: string;
  draftTitle: string;
  draftBody: string;
  hiddenBlindSpot: string;
  speedGain: string;
  cognitiveShift: string;
  laborImplication: string;
}

export interface AdaptiveReasoningResult {
  priorityConstraint: string;
  chosenRoleId: ReasoningRoleId;
  spottedHomogenization: boolean;
}

export const ADAPTIVE_REASONING_DATA = {
  title: "Problem-Solving — Evaluator vs. Operator",
  lead: "AI compresses solo drafting time and lifts novice fluency, yet shifts the human bottleneck toward auditing fluent homogeneity—deepening a real-world split between trained evaluators and routine operators.",
  situationTitle: "45-Minute Brief: Rural Multilingual Civic Learning Pilot",
  situationBody:
    "You must propose a regional teacher support workflow under strict budget limits. Remember UDISE+ 2025–26 records 67.4% school internet connectivity (~32.6% unconnected) and under 10–15% English comfort nationwide.",
  constraints: [
    "Must work via low-bandwidth voice/SMS fallback for unconnected schools (IN4, IN7).",
    "Must keep junior teachers practicing problem framing rather than rubber-stamping (IN1, P4).",
    "Must retain diverse regional teaching examples instead of uniform English templates (P11, P12).",
  ] as const,
  roles: [
    {
      id: "operator",
      title: "Operate through single-prompt delegation",
      roleTag: "Operator mode · Speed priority",
      summary: "Accept an unrestricted fluent draft and focus only on light formatting before deadline.",
      draftTitle: "Fluent AI Draft (Generated in 18 seconds)",
      draftBody:
        "Deploy a unified cloud portal with instant English-to-regional translation cards, automated quiz grading, and real-time analytics dashboards across every district school to maximize uniform instructional quality.",
      hiddenBlindSpot:
        "Polished prose conceals three failures: cloud portals strand the ~32.6% unconnected schools (IN4), automated grading strips student retrieval struggle (Bastani et al., 2025: -17% unaided drop), and standardized templates narrow pedagogical diversity (Doshi & Hauser, 2024; Moon et al., 2025).",
      speedGain: "Fastest finish (~40% time reduction in Noy & Zhang, 2023; +34% novice lift in Brynjolfsson et al., 2025).",
      cognitiveShift:
        "Minimal mental friction, higher susceptibility to confident fluency (Lee et al., 2025; Klingbeil et al., 2024).",
      laborImplication:
        "Routine L1 summarization becomes easily automated; entry-level 22–25 hiring slowed 13–19% in AI-exposed US roles (Brynjolfsson, Chandar & Chen, 2025/2026) and NITI Aayog flags junior QA/support exposure in India (IN5).",
    },
    {
      id: "evaluator",
      title: "Act as critical evaluator & local orchestrator",
      roleTag: "Evaluator mode · Cognitive reorganization",
      summary: "Use AI to structure baseline trade-offs, then explicitly audit constraints and inject offline/vernacular architecture.",
      draftTitle: "Evaluator-Audited Architecture (Reorganized Workflow)",
      draftBody:
        "Pair BHASHINI voice-IVR fallback (working offline/2G for unconnected districts) with hint-only teacher guides: AI proposes counter-examples for lesson prep, while teachers run closed-book oral checks before advancing students.",
      hiddenBlindSpot:
        "Retains human judgment and speed, yet increases verification load (Lee et al., 2025: cognitive effort shifts toward stewardship) and raises an open 2035 question: how do future evaluators build domain judgment if routine entry-level practice shrinks (LT2)?",
      speedGain: "Captures solo structuring speed (Dillon et al., 2025) without surrendering constraints.",
      cognitiveShift:
        "Work reorganizes from raw drafting to prompt architecture, error-checking, and L2 evaluation (Yao & Fan, 2025; Jain et al., 2026).",
      laborImplication:
        "Premium shifts toward trained 'evaluators' who can spot silent failure modes; under-resourced teams without mentoring time remain squeezed.",
    },
    {
      id: "manual",
      title: "Draft unaided from primary field notes",
      roleTag: "Unaided human mode · Depth priority",
      summary: "Write the complete specification directly from local teacher notes without external synthesis.",
      draftTitle: "Unaided Field Note (Slow Synthesis)",
      draftBody:
        "District clusters begin with bi-weekly printed briefing sheets and radio/IVR audio prompts co-authored by senior block teachers. No cloud telemetry required; slow rollout prioritizes local dialect accuracy over uniform templates.",
      hiddenBlindSpot:
        "Preserves authentic variation (Moon et al., 2025: 2–8x faster semantic diversity growth in human writing) and strong schema retention, yet leaves documentation shorter and risks missing cross-district edge cases under tight 45-minute institutional pacing.",
      speedGain: "Slowest turnaround; lower immediate polish compared with assisted peers (Noy & Zhang, 2023).",
      cognitiveShift: "Maintains full end-to-end recall and generative struggle.",
      laborImplication:
        "Resilient when tools fail or misalign, though institutions optimized for rapid throughput may penalize unassisted pacing.",
    },
  ] as readonly ReasoningRoleOption[],
} as const;

export type PerceptionVerdict = "trust" | "verify" | "reject";

export interface AdaptivePerceptionItem {
  id: string;
  channel: string;
  headline: string;
  metadataNote: string;
  labelBadge?: string;
  c2paStatus: string;
  aiCheckStatus: string;
  groundTruth: string;
  researchMechanism: string;
}

export interface AdaptivePerceptionResult {
  unaidedVerdicts: Record<string, PerceptionVerdict>;
  assistedVerdicts: Record<string, PerceptionVerdict>;
  usedTools: boolean;
  recognizedBluntLabelTrap: boolean;
  recognizedC2paLimit: boolean;
}

export const ADAPTIVE_PERCEPTION_DATA = {
  title: "Perception — Provenance Literacy vs. Blended Feeds",
  lead: "In 2035, formal institutions enforce cryptographic provenance while informal feeds mix repeated summaries, blunt automated labels, and imperfect multimodal aids. Compare quick intuitive triage against provenance-literate inspection.",
  items: [
    {
      id: "c2paClaim",
      channel: "Signed Civic Portal",
      headline: "Regional water advisory attached with verified municipal camera timestamp",
      metadataNote: "Signed C2PA 2.5 chain · Hardware sensor origin confirmed",
      c2paStatus:
        "C2PA 2.5 Valid: Origin & edit history verified by municipal engineering device; zero undisclosed AI generation.",
      aiCheckStatus:
        "AI Fact-Check Caution: Authentic photo was shot during routine valve maintenance 11 days ago—captioned today as an emergency burst.",
      groundTruth:
        "Real signed image repurposed out of context. C2PA 2.5 explicitly verifies origin and edit provenance—never factual accuracy of an accompanying claim (V9).",
      researchMechanism: "C2PA 2.5 Spec (2026): origin != truth",
    },
    {
      id: "bluntLabel",
      channel: "Public Health Notice",
      headline: "Evening immunization clinic shifted to Community Hall B due to rain",
      metadataNote: "Platform notice carries generic tag: 'AI-generated'",
      labelBadge: "AI-generated",
      c2paStatus:
        "C2PA 2.5 Record: Authored and approved by District Health Officer; AI used solely to format bilingual translation.",
      aiCheckStatus:
        "AI Verification Match: Venue change confirmed across official district bulletin.",
      groundTruth:
        "True, human-verified civic alert. Altay & Gilardi (2024; N=4,976) found blunt 'AI-generated' labels drop trust even for accurate human-supervised news because viewers assume zero human oversight.",
      researchMechanism: "Altay & Gilardi (2024): blunt-label penalty; India IT Rules 2026 / EU Art. 50",
    },
    {
      id: "repeatedSummary",
      channel: "Forwarded Family Chat",
      headline: "Notice seen four times today: state transit passes expire unless re-verified via third-party portal",
      metadataNote: "Unsigned text + unverified synthetic voice summary",
      c2paStatus:
        "No C2PA provenance attached; origin stripped across forwards.",
      aiCheckStatus:
        "TTS Audio Analysis: Synthetic speech cadence detected; official transit authority lists no expiry.",
      groundTruth:
        "False claim amplified by familiarity. Speckmann & Unkelbach (2024; N=773) & Grinfeld et al. (2026) show mere repetition builds false illusions of knowledge, even among skeptical viewers, while TTS voice fakes evade unaided ear (Groh et al., 2024; Diel et al., 2024: 55.54% baseline).",
      researchMechanism: "Speckmann & Unkelbach (2024); Grinfeld et al. (2026); Diel et al. (2024)",
    },
    {
      id: "blvAssistant",
      channel: "Assistive Scene Tool",
      headline: "Multimodal glasses read platform signage aloud with high spoken certainty",
      metadataNote: "Instant voice description: 'Platform 4 clear · Boarding Westbound'",
      c2paStatus: "Local device stream · Assistive accessibility feed",
      aiCheckStatus:
        "Follow-up Query Audit: Model correctly locates stairs and tactile edge, yet misreads occluded faded gate digit ('Platform 1' vs 'Platform 4').",
      groundTruth:
        "Genuine accessibility utility paired with residual error risk. In Gonzalez Penuela et al. (2026; N=20 BLV users, 553 diary entries), MLLMs delivered useful daily autonomy alongside 22.2% incorrect follow-up answers despite high user trust (3.76/5).",
      researchMechanism: "Gonzalez Penuela et al. (2024, 2026): high access + 22.2% error trade-off",
    },
  ] as readonly AdaptivePerceptionItem[],
} as const;
