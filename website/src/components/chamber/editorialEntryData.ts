import type { PortalScenarioId } from "./chamberTypes";

export interface EditorialEntryConfig {
  id: PortalScenarioId;
  eyebrow: string;
  trajectoryNote: string;
  title: string;
  narrative: string;
  ctaLabel: string;
  accentHex: string;
  imageSrc: string;
  imageAlt: string;
  imageObjectPosition: string;
  photoCredit: string;
}

/**
 * Editorial entry data for the three 2035 human futures.
 * Grounded in verified scenario frameworks; photographic assets stored locally under /public/images/editorial.
 */
export const EDITORIAL_ENTRIES: Record<PortalScenarioId, EditorialEntryConfig> = {
  augmented: {
    id: "augmented",
    eyebrow: "Human Futures Archive",
    trajectoryNote: "Desirable trajectory · Preserved human agency",
    title: "The Augmented Human",
    narrative:
      "Deliberate guardrails and tool design keep final judgment with the person in the room. Computational systems help test weak assumptions, retrieve overlooked context, and refine close observation without replacing the human effort that builds durable skill.",
    ctaLabel: "Enter the editorial",
    accentHex: "#78cbbf",
    imageSrc: "/images/editorial/augmented-human.jpg",
    imageAlt:
      "A geneticist working independently at a dimly lit laboratory bench, consulting a laptop beside physical research instruments",
    imageObjectPosition: "56% 24%",
    photoCredit: "Photograph: East Midlands Snapper · CC BY-SA 4.0",
  },
  adaptive: {
    id: "adaptive",
    eyebrow: "Human Futures Archive",
    trajectoryNote: "Middling trajectory · Cognitive reorganization",
    title: "The Adaptive Human",
    narrative:
      "Everyday work, reading, and conversation reorganize quietly around continuous computational assistance. Fluency shifts from holding facts internally to routing, editing, and judging rapid outputs—delivering real speed alongside uneven cognitive trade-offs.",
    ctaLabel: "Enter the editorial",
    accentHex: "#a4b3ec",
    imageSrc: "/images/editorial/adaptive-human.jpg",
    imageAlt:
      "A man seated at a quiet daytime cafe table working smoothly across his laptop beside soft window curtains",
    imageObjectPosition: "66% 30%",
    photoCredit: "Photograph: Shixart1985 · CC BY 2.0",
  },
  dependent: {
    id: "dependent",
    eyebrow: "Human Futures Archive",
    trajectoryNote: "Cautionary trajectory · Frictionless delegation",
    title: "The Dependent Human",
    narrative:
      "When every pause for recall or scrutiny is smoothed over automatically, delegation turns from convenience into habit. Independent memory, critical evaluation, and unprompted attention slowly atrophy in the stillness between uninterrupted feeds.",
    ctaLabel: "Enter the editorial",
    accentHex: "#dfa86d",
    imageSrc: "/images/editorial/dependent-human.jpg",
    imageAlt:
      "A solitary person illuminated only by the light of a handheld smartphone screen in an otherwise dark room",
    imageObjectPosition: "50% 42%",
    photoCredit: "Photograph: Japanexperterna.se · CC BY-SA 2.0",
  },
};
