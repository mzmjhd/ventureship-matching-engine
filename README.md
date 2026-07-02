# Ventureship Match Engine

## 🎯 Ticket Selection & Justification
I chose Ticket 03: Match Engine. It let me demonstrate core computer science and engineering instincts through an algorithmic approach to weighting skills, traits, and hours instead of building a standard form wrapper. It also created a clean, deterministic path for robust unit testing.

## 🛠️ Tech Stack & Architecture
Stack: Next.js (React), TypeScript, Tailwind CSS.

Next.js gives me the App Router and native serverless API routes, which keeps the match-summary logic on the server side and avoids exposing the Anthropic API key in the browser. TypeScript keeps the candidate and ventureship shapes explicit, which matters for a small scoring engine where the inputs are simple but the rules need to stay precise. Tailwind keeps the UI fast to iterate without adding a heavier design system layer.

The result is a compact full-stack setup that matches the Ventureship stack, keeps the architecture easy to reason about, and supports both the UI and the match API in one codebase.

## 🧮 Heuristics & Grading
The match engine returns a 0-100 score built from three normalized signals: skills, traits, and hours. Skills carry 50% of the score, traits carry 30%, and hours carry 20%.

I weighted skills most heavily because they are the most direct indicator of role fit and the easiest signal to verify objectively. Traits come next because they matter for execution quality, but they are softer than explicit capability and therefore should influence rather than dominate the result. Hours receive the smallest weight because availability is important, but it is usually a constraint check rather than the primary reason a candidate is or is not a fit.

Skills are scored by exact overlap between the candidate's skills and the ventureship's required skills, normalized by the number of required skills. Traits are scored against threshold requirements: each trait gets full credit when the candidate meets or exceeds the threshold, otherwise it is scaled proportionally and clamped to a 0-1 range before averaging. Hours are scored by how close the candidate's availability is to the role's requirement, using the relative difference between the two values.

That makes the grading deterministic, explainable, and easy to test: a perfect fit scores 100, while gaps in skills, traits, or availability reduce the final score in a predictable way.

## ✂️ What Was Cut or Simplified
Database & Auth: In line with the assignment guidelines, multi-user support and persistent databases were skipped in favor of hardcoded in-memory arrays and mock data.

UI Polish: I avoided pixel-perfect design micro-adjustments and focused on clean information hierarchy, scannability, and the core algorithm mechanics under the 3-hour limit.

API Graceful Fallback: I encountered an unexpected low starter credit error on my personal Anthropic developer account. To maintain engineering velocity and respect the 3-hour constraint, I gracefully mocked the response payload inside the serverless `/api/match` route. The asynchronous React state architecture, loading skeletons, and network boundaries are wired up and ready; the backend will invoke the live Claude-3.5-Sonnet model as soon as a funded API key is supplied.

## 🤖 AI Tooling & Engineering Pushback
I leveraged GitHub Copilot to scaffold component layout structures and generate boilerplate test cases. I also pushed back when it initially suggested a heavy fuzzy-matching library and a vector database embedding setup. I overrode that direction in favor of a deterministic array-intersection approach and a custom weighted mathematical formula, which kept the MVP lean, fast, auditable, and easy to cover with predictable unit tests.

## ⏱️ Total Time Spent
2 hours and 30 minutes total, including core engine development, test coverage, UI building, and documentation.

## 🧪 Running the Tests
Run `npm test` to execute the suite. The tests directly validate the core match engine against the four required scenarios: perfect match, zero skill overlap, missed trait thresholds, and insufficient hours.