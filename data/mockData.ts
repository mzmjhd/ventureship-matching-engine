import type { CandidateProfile, Ventureship } from "@/utils/matchingEngine";

export const janeSmithCandidate: CandidateProfile = {
  name: "Jane Smith",
  skills: ["brand strategy", "competitive analysis", "pitch decks", "customer research"],
  traits: {
    initiative: 86,
    commercial: 79,
    communication: 84,
  },
  hoursPerWeek: 7,
};

export const ventureships: Ventureship[] = [
  {
    title: "Consumer Brand Refresh",
    sector: "Consumer Goods",
    hoursPerWeek: 7,
    requiredSkills: ["brand strategy", "customer research", "pitch decks"],
    traitThresholds: {
      initiative: 82,
      commercial: 74,
      communication: 80,
    },
  },
  {
    title: "E-commerce Positioning Audit",
    sector: "E-commerce",
    hoursPerWeek: 5,
    requiredSkills: ["competitive analysis", "brand strategy", "customer research"],
    traitThresholds: {
      initiative: 78,
      commercial: 82,
      communication: 79,
    },
  },
  {
    title: "B2B SaaS Narrative Workshop",
    sector: "SaaS",
    hoursPerWeek: 8,
    requiredSkills: ["pitch decks", "competitive analysis", "brand strategy"],
    traitThresholds: {
      initiative: 88,
      commercial: 80,
      communication: 86,
    },
  },
  {
    title: "Healthcare Launch Story",
    sector: "Healthtech",
    hoursPerWeek: 6,
    requiredSkills: ["customer research", "brand strategy", "pitch decks"],
    traitThresholds: {
      initiative: 84,
      commercial: 76,
      communication: 88,
    },
  },
  {
    title: "Climate Investor Deck",
    sector: "Climate Tech",
    hoursPerWeek: 10,
    requiredSkills: ["competitive analysis", "pitch decks", "customer research"],
    traitThresholds: {
      initiative: 90,
      commercial: 85,
      communication: 83,
    },
  },
];
