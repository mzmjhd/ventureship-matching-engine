export type TraitName = "initiative" | "commercial" | "communication";

export type CandidateProfile = {
  name: string;
  skills: string[];
  traits: Record<TraitName, number>;
  hoursPerWeek: number;
};

export type Ventureship = {
  title: string;
  sector: string;
  hoursPerWeek: number;
  requiredSkills: string[];
  traitThresholds: Partial<Record<TraitName, number>>;
};

export const MATCH_SCORE_WEIGHTS = {
  skills: 0.5,
  traits: 0.3,
  hours: 0.2,
} as const;

type MatchBreakdown = {
  skills: number;
  traits: number;
  hours: number;
};

function clamp(value: number, min = 0, max = 1) {
  return Math.min(max, Math.max(min, value));
}

function average(values: number[]) {
  if (values.length === 0) {
    return 1;
  }

  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function normalizeSkillScore(candidateSkills: string[], requiredSkills: string[]) {
  if (requiredSkills.length === 0) {
    return 1;
  }

  const candidateSkillSet = new Set(candidateSkills.map((skill) => skill.toLowerCase()));
  const overlapCount = requiredSkills.filter((skill) =>
    candidateSkillSet.has(skill.toLowerCase()),
  ).length;

  return overlapCount / requiredSkills.length;
}

function normalizeTraitScore(
  candidateTraits: CandidateProfile["traits"],
  traitThresholds: Ventureship["traitThresholds"],
) {
  const scores = Object.entries(traitThresholds).map(([trait, threshold]) => {
    const candidateValue = candidateTraits[trait as TraitName];

    if (candidateValue >= threshold) {
      return 1;
    }

    return clamp(candidateValue / threshold);
  });

  return average(scores);
}

function normalizeHoursScore(candidateHoursPerWeek: number, requiredHoursPerWeek: number) {
  if (candidateHoursPerWeek <= 0 || requiredHoursPerWeek <= 0) {
    return 0;
  }

  const differenceRatio =
    Math.abs(candidateHoursPerWeek - requiredHoursPerWeek) /
    Math.max(candidateHoursPerWeek, requiredHoursPerWeek);

  return clamp(1 - differenceRatio);
}

export function scoreMatchBreakdown(
  candidate: CandidateProfile,
  ventureship: Ventureship,
): MatchBreakdown {
  return {
    skills: normalizeSkillScore(candidate.skills, ventureship.requiredSkills),
    traits: normalizeTraitScore(candidate.traits, ventureship.traitThresholds),
    hours: normalizeHoursScore(candidate.hoursPerWeek, ventureship.hoursPerWeek),
  };
}

export function scoreMatch(candidate: CandidateProfile, ventureship: Ventureship) {
  const breakdown = scoreMatchBreakdown(candidate, ventureship);
  const weightedScore =
    breakdown.skills * MATCH_SCORE_WEIGHTS.skills +
    breakdown.traits * MATCH_SCORE_WEIGHTS.traits +
    breakdown.hours * MATCH_SCORE_WEIGHTS.hours;

  return Math.round(weightedScore * 100);
}
