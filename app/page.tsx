"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { janeSmithCandidate, ventureships } from "@/data/mockData";
import {
  scoreMatch,
  scoreMatchBreakdown,
  type CandidateProfile,
  type Ventureship,
} from "@/utils/matchingEngine";

type ScoredVentureship = Ventureship & {
  score: number;
  breakdown: ReturnType<typeof scoreMatchBreakdown>;
};

type MatchResponse = {
  sentence?: string;
  error?: string;
};

function Pill({ children }: { children: ReactNode }) {
  return (
    <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600 shadow-sm shadow-slate-200/50">
      {children}
    </span>
  );
}

function ScoreBar({ label, value }: { label: string; value: number }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs font-medium text-slate-600">
        <span>{label}</span>
        <span>{value}%</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-gradient-to-r from-cyan-500 via-sky-500 to-emerald-500"
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}

function CandidateStatsCard({ candidate }: { candidate: CandidateProfile }) {
  return (
    <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white/90 shadow-[0_24px_80px_-40px_rgba(15,23,42,0.35)] backdrop-blur-sm">
      <div className="flex flex-col gap-6 border-b border-slate-100 bg-[linear-gradient(135deg,rgba(8,145,178,0.08),rgba(14,165,233,0.02),rgba(16,185,129,0.08))] p-6 sm:p-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-4">
          <div className="inline-flex rounded-full border border-cyan-200 bg-cyan-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-cyan-700">
            Candidate profile
          </div>
          <div className="space-y-2">
            <h1 className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
              {candidate.name}
            </h1>
            <p className="max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
              Hardcoded candidate profile used to score and explain the best venture fit.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 sm:min-w-[24rem]">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="text-xs uppercase tracking-[0.16em] text-slate-500">Hours</div>
            <div className="mt-1 text-2xl font-semibold text-slate-950">{candidate.hoursPerWeek}</div>
            <div className="mt-1 text-sm text-slate-600">per week</div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="text-xs uppercase tracking-[0.16em] text-slate-500">Skills</div>
            <div className="mt-1 text-2xl font-semibold text-slate-950">{candidate.skills.length}</div>
            <div className="mt-1 text-sm text-slate-600">core strengths</div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="text-xs uppercase tracking-[0.16em] text-slate-500">Traits</div>
            <div className="mt-1 text-2xl font-semibold text-slate-950">3</div>
            <div className="mt-1 text-sm text-slate-600">benchmarked</div>
          </div>
        </div>
      </div>

      <div className="grid gap-6 p-6 sm:p-8 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-5">
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">
              Skills
            </h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {candidate.skills.map((skill) => (
                <Pill key={skill}>{skill}</Pill>
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">
              Trait strengths
            </h2>
            <div className="mt-4 space-y-4">
              <ScoreBar label="Initiative" value={candidate.traits.initiative} />
              <ScoreBar label="Commercial" value={candidate.traits.commercial} />
              <ScoreBar label="Communication" value={candidate.traits.communication} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
          <div className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
            Matching model
          </div>
          <div className="mt-4 space-y-3 text-sm leading-6 text-slate-600">
            <p>
              Scores are computed deterministically with a 50% skill overlap, 30% trait threshold,
              and 20% hours-fit weighting.
            </p>
            <p>
              The top-scoring ventureship is automatically sent to the local AI endpoint for a
              single-sentence explanation.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function VentureshipCard({
  match,
  explanation,
  loadingExplanation,
  isTopMatch,
}: {
  match: ScoredVentureship;
  explanation?: string;
  loadingExplanation?: boolean;
  isTopMatch: boolean;
}) {
  return (
    <article
      className={`group flex h-full flex-col overflow-hidden rounded-3xl border bg-white shadow-[0_18px_60px_-38px_rgba(15,23,42,0.45)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_28px_70px_-35px_rgba(15,23,42,0.5)] ${
        isTopMatch ? "border-cyan-300 ring-1 ring-cyan-200" : "border-slate-200"
      }`}
    >
      <div className="flex items-start justify-between gap-4 border-b border-slate-100 bg-[linear-gradient(135deg,rgba(8,145,178,0.06),rgba(255,255,255,0.96))] p-5">
        <div className="space-y-2">
          <div className="inline-flex rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
            {match.sector}
          </div>
          <div>
            <h3 className="text-xl font-semibold tracking-tight text-slate-950">{match.title}</h3>
            <p className="mt-1 text-sm text-slate-600">{match.hoursPerWeek} hours per week</p>
          </div>
        </div>

        <div className="rounded-2xl bg-slate-950 px-4 py-3 text-right text-white shadow-lg shadow-slate-950/10">
          <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-300">
            Match score
          </div>
          <div className="text-3xl font-semibold leading-none">{match.score}</div>
          <div className="mt-1 text-xs text-slate-300">out of 100</div>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-5 p-5">
        <div className="flex flex-wrap gap-2">
          {match.requiredSkills.map((skill) => (
            <Pill key={skill}>{skill}</Pill>
          ))}
        </div>

        <div className="grid gap-3">
          <ScoreBar label="Skill fit" value={Math.round(match.breakdown.skills * 100)} />
          <ScoreBar label="Trait fit" value={Math.round(match.breakdown.traits * 100)} />
          <ScoreBar label="Hours fit" value={Math.round(match.breakdown.hours * 100)} />
        </div>

        {isTopMatch ? (
          <div className="mt-auto space-y-3 rounded-2xl border border-cyan-200 bg-[linear-gradient(135deg,rgba(8,145,178,0.08),rgba(255,255,255,0.96))] p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="text-sm font-semibold text-slate-900">Claude explanation</div>
              {loadingExplanation ? (
                <span className="text-xs font-medium text-slate-500">Analyzing...</span>
              ) : (
                <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                  Top match
                </span>
              )}
            </div>
            <p className="min-h-[3.5rem] text-sm leading-6 text-slate-700">
              {loadingExplanation
                ? "Waiting for the local AI explanation to load."
                : explanation ?? "The AI explanation could not be loaded."}
            </p>
          </div>
        ) : null}
      </div>
    </article>
  );
}

export default function Home() {
  const [explanation, setExplanation] = useState<string | null>(null);
  const [loadingExplanation, setLoadingExplanation] = useState(true);

  const scoredVentureships = useMemo<ScoredVentureship[]>(() => {
    return ventureships
      .map((ventureship) => ({
        ...ventureship,
        score: scoreMatch(janeSmithCandidate, ventureship),
        breakdown: scoreMatchBreakdown(janeSmithCandidate, ventureship),
      }))
      .sort((left, right) => right.score - left.score);
  }, []);

  const topMatch = scoredVentureships[0];

  useEffect(() => {
    let active = true;

    async function fetchExplanation() {
      if (!topMatch) {
        setLoadingExplanation(false);
        return;
      }

      setLoadingExplanation(true);

      try {
        const response = await fetch("/api/match", {
          method: "POST",
          headers: {
            "content-type": "application/json",
          },
          body: JSON.stringify({
            candidate: janeSmithCandidate,
            topMatch,
          }),
        });

        const payload = (await response.json()) as MatchResponse;

        if (!active) {
          return;
        }

        if (!response.ok) {
          setExplanation(payload.error ?? "The AI explanation could not be loaded.");
          return;
        }

        setExplanation(payload.sentence ?? "The AI explanation could not be loaded.");
      } catch {
        if (active) {
          setExplanation("The AI explanation could not be loaded.");
        }
      } finally {
        if (active) {
          setLoadingExplanation(false);
        }
      }
    }

    fetchExplanation();

    return () => {
      active = false;
    };
  }, [topMatch]);

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(14,165,233,0.14),_transparent_30%),linear-gradient(180deg,#f8fafc_0%,#eef6fb_46%,#f8fafc_100%)] px-4 py-8 text-slate-950 sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-8">
        <header className="flex flex-col gap-4 pt-2">
          <div className="inline-flex w-fit rounded-full border border-cyan-200 bg-white/80 px-4 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-cyan-700 shadow-sm backdrop-blur">
            Ventureship matching dashboard
          </div>
          <div className="max-w-3xl space-y-3">
            <h1 className="text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl">
              Jane Smith’s match ranking, scored and explained in one place.
            </h1>
            <p className="text-base leading-7 text-slate-600 sm:text-lg">
              The interface calculates deterministic match scores on load, ranks all five projects,
              and pulls an AI summary for the strongest fit.
            </p>
          </div>
        </header>

        <CandidateStatsCard candidate={janeSmithCandidate} />

        <section className="space-y-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-slate-950">
                Sorted ventureships
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Highest match score first, with the top card carrying the Claude explanation.
              </p>
            </div>
            <div className="text-sm text-slate-500">
              Top match: <span className="font-semibold text-slate-900">{topMatch?.title}</span>
            </div>
          </div>

          <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
            {scoredVentureships.map((match, index) => (
              <div key={match.title} className={index === 0 ? "lg:col-span-2 xl:col-span-1" : ""}>
                <VentureshipCard
                  match={match}
                  explanation={index === 0 ? explanation ?? undefined : undefined}
                  loadingExplanation={index === 0 ? loadingExplanation : false}
                  isTopMatch={index === 0}
                />
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
