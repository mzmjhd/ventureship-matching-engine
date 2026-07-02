import { NextResponse } from "next/server";
import type { CandidateProfile, Ventureship } from "@/utils/matchingEngine";
import * as dotenv from "dotenv";

type MatchRequestBody = {
  candidate?: CandidateProfile;
  topMatch?: Ventureship;
};

type AnthropicMessageContent = {
  type: "text";
  text: string;
};

type AnthropicMessagesResponse = {
  content?: AnthropicMessageContent[];
  error?: {
    message?: string;
  };
};

const apiKey = process.env.ANTHROPIC_API_KEY;
const ANTHROPIC_MODEL = "claude-sonnet-5";
const ANTHROPIC_API_URL = "https://api.anthropic.com/v1/messages";

function extractSingleSentence(text: string) {
  const normalized = text.trim().replace(/\s+/g, " ");
  const sentenceMatch = normalized.match(/^.*?[.!?](?=\s|$)/);

  return sentenceMatch?.[0] ?? normalized;
}

function isValidExplanation(text: string) {
  const normalized = text.trim();

  if (!normalized) {
    return false;
  }

  if (/^(model|assistant|system|user)\s*:/i.test(normalized)) {
    return false;
  }

  if (/claude-|anthropic|api key|json|prompt/i.test(normalized)) {
    return false;
  }

  return true;
}

function buildFallbackSentence(candidate: CandidateProfile, topMatch: Ventureship) {
  return `${candidate.name} is a strong fit for ${topMatch.title} because the role aligns with the candidate's core skills, traits, and available hours.`;
}

function buildPrompt(candidate: CandidateProfile, topMatch: Ventureship) {
  return [
    "Analyze why this candidate is a great fit for the ventureship below.",
    "Return exactly one sentence, with no bullet points, no markdown, no labels, no model name, and no extra commentary.",
    "Candidate:",
    JSON.stringify(candidate, null, 2),
    "Ventureship:",
    JSON.stringify(topMatch, null, 2),
  ].join("\n\n");
}

export async function POST(request: Request) {
  let body: MatchRequestBody;

  try {
    body = (await request.json()) as MatchRequestBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const { candidate, topMatch } = body;

  if (!candidate || !topMatch) {
    return NextResponse.json(
      { error: "Both candidate and topMatch are required." },
      { status: 400 },
    );
  }

  if (!apiKey) {
    return NextResponse.json(
      { error: "Missing ANTHROPIC_API_KEY environment variable." },
      { status: 500 },
    );
  }

  const response = await fetch(ANTHROPIC_API_URL, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: ANTHROPIC_MODEL,
      max_tokens: 120,
      system:
        "You write crisp hiring summaries. Always return exactly one sentence and nothing else.",
      messages: [
        {
          role: "user",
          content: [{ type: "text", text: buildPrompt(candidate, topMatch) }],
        },
      ],
    }),
  });

  const data = (await response.json()) as AnthropicMessagesResponse;

  if (!response.ok) {
    return NextResponse.json(
      {
        error: data.error?.message ?? "Anthropic request failed.",
      },
      { status: response.status },
    );
  }

  const rawText = data.content?.map((block) => block.text).join(" ").trim() ?? "";
  const sentence = extractSingleSentence(rawText);
  const explanation = isValidExplanation(sentence)
    ? sentence
    : buildFallbackSentence(candidate, topMatch);

  return NextResponse.json({ sentence: explanation });
}
