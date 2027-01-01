export type ChamberPhase =
  | "waking"
  | "idle"
  | "typing"
  | "zooming_in"
  | "archive_folder"
  | "opening_folder"
  | "three_realities"
  | "closing_folder"
  | "reality_view";

export type PortalScenarioId = "augmented" | "adaptive" | "dependent";

export type CognitiveDimensionLabel = "Memory" | "Reasoning" | "Perception";

export interface PortalDimensionRow {
  label: CognitiveDimensionLabel;
  text: string;
}

export interface PortalScenarioConfig {
  id: PortalScenarioId;
  title: string;
  shortTitle: string;
  description: string;
  accentHex: string;
  dimensions: readonly PortalDimensionRow[];
}

export const PORTAL_SCENARIOS: readonly PortalScenarioConfig[] = [
  {
    id: "augmented",
    title: "Augmented Human",
    shortTitle: "Augmented",
    description: "Guardrails and design keep your judgment yours.",
    accentHex: "#78cbbf",
    dimensions: [
      { label: "Memory", text: "You recall first, then check." },
      { label: "Reasoning", text: "You form a view, AI tests it." },
      {
        label: "Perception",
        text: "You notice for yourself, with help on request.",
      },
    ],
  },
  {
    id: "adaptive",
    title: "Adaptive Human",
    shortTitle: "Adaptive",
    description: "You reorganize how you think around AI.",
    accentHex: "#a4b3ec",
    dimensions: [
      { label: "Memory", text: "You remember where to look things up." },
      { label: "Reasoning", text: "AI drafts, you edit and approve." },
      { label: "Perception", text: "You see the world with AI's highlights." },
    ],
  },
  {
    id: "dependent",
    title: "Dependent Human",
    shortTitle: "Dependent",
    description: "Easy delegation slowly wears your skills away.",
    accentHex: "#dfa86d",
    dimensions: [
      { label: "Memory", text: "You stop trying to recall." },
      { label: "Reasoning", text: "You accept the first suggestion." },
      { label: "Perception", text: "You notice only what you're prompted to." },
    ],
  },
] as const;
