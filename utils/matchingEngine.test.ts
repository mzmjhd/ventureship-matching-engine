import { describe, expect, it } from "vitest";
import {
  scoreMatch,
  scoreMatchBreakdown,
  type CandidateProfile,
  type Ventureship,
} from "./matchingEngine";

const janeSmith: CandidateProfile = {
  name: "Jane Smith",
  skills: ["brand strategy", "competitive analysis", "pitch decks", "customer research"],
  traits: {
    initiative: 86,
    commercial: 79,
    communication: 84,
  },
  hoursPerWeek: 7,
};

describe("matchingEngine", () => {

  //Test for perfect match
  it("returns a perfect 100 score when all criteria align exactly", () => {
    const perfectMatch: Ventureship = {
      title: "Perfect Fit",
      sector: "Consumer",
      hoursPerWeek: 7,
      requiredSkills: ["brand strategy", "competitive analysis", "pitch decks", "customer research"],
      traitThresholds: {
        initiative: 86,
        commercial: 79,
        communication: 84,
      },
    };

    const breakdown = scoreMatchBreakdown(janeSmith, perfectMatch);
    const score = scoreMatch(janeSmith, perfectMatch);

    console.log(`Perfect match score: ${score}`);

    expect(score).toBe(100);
    expect(breakdown).toEqual({
      skills: 1,
      traits: 1,
      hours: 1,
    });
  });

  //Test for zero skill overlap
  it("scores zero skill overlap as a skills fit of 0", () => {
    const zeroSkillOverlap: Ventureship = {
      title: "Different Skill Set",
      sector: "Healthtech",
      hoursPerWeek: 7,
      requiredSkills: ["financial modeling", "ops planning", "data engineering"],
      traitThresholds: {
        initiative: 70,
        commercial: 70,
        communication: 70,
      },
    };

    const breakdown = scoreMatchBreakdown(janeSmith, zeroSkillOverlap);
    const score = scoreMatch(janeSmith, zeroSkillOverlap);

    console.log(`Zero skill overlap score: ${score}`);

    expect(breakdown.skills).toBe(0);
    expect(score).toBe(50);
  });

  //Test for trait threshold mismatch
  it("reduces the score when a trait threshold is not met", () => {
    const traitMismatch: Ventureship = {
      title: "Stretch Trait Fit",
      sector: "SaaS",
      hoursPerWeek: 7,
      requiredSkills: ["brand strategy", "competitive analysis", "pitch decks", "customer research"],
      traitThresholds: {
        initiative: 100,
        commercial: 79,
        communication: 84,
      },
    };

    const breakdown = scoreMatchBreakdown(janeSmith, traitMismatch);
    const score = scoreMatch(janeSmith, traitMismatch);

    console.log(`Trait threshold mismatch score: ${score}`);

    expect(breakdown.traits).toBeLessThan(1);
    expect(score).toBeLessThan(100);
  });

  //Test for not enough hours
  it("reduces the score when the candidate does not have enough hours", () => {
    const insufficientHours: Ventureship = {
      title: "More Time Needed",
      sector: "Climate Tech",
      hoursPerWeek: 10,
      requiredSkills: ["brand strategy", "competitive analysis", "pitch decks", "customer research"],
      traitThresholds: {
        initiative: 86,
        commercial: 79,
        communication: 84,
      },
    };

    const breakdown = scoreMatchBreakdown(janeSmith, insufficientHours);
    const score = scoreMatch(janeSmith, insufficientHours);

    console.log(`Insufficient hours score: ${score}`);

    expect(breakdown.hours).toBeLessThan(1);
    expect(score).toBeLessThan(100);
  });
});
