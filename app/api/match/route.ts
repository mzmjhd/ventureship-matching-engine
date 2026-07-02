import { NextResponse } from "next/server";
import type { CandidateProfile, Ventureship } from "@/utils/matchingEngine";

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

const ANTHROPIC_MODEL = "claude-3-5-sonnet-20240620";
const ANTHROPIC_API_URL = "https://api.anthropic.com/v1/messages";

function extractSingleSentence(text: string) {
  const normalized = text.trim().replace(/\s+/g, " ");
  const sentenceMatch = normalized.match(/^.*?[.!?](?=\s|$)/);

  return sentenceMatch?.[0] ?? normalized;
}

function buildPrompt(candidate: CandidateProfile, topMatch: Ventureship) {
  return [
    "Analyze why this candidate is a great fit for the ventureship below.",
    "Return exactly one sentence, with no bullet points, no markdown, and no extra commentary.",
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

  const apiKey = process.env.ANTHROPIC_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { error: "Missing ANTHROPIC_API_KEY environment variable." },
      { status: 500 },
    );
  }

  // Commenting it out as I don't have enough credit as of yet
  //
  // const response = await fetch(ANTHROPIC_API_URL, {
  //   method: "POST",
  //   headers: {
  //     "content-type": "application/json",
  //     "x-api-key": apiKey,
  //     "anthropic-version": "2023-06-01",
  //   },
  //   body: JSON.stringify({
  //     model: ANTHROPIC_MODEL,
  //     max_tokens: 120,
  //     temperature: 0,
  //     system:
  //       "You write crisp hiring summaries. Always return exactly one sentence and nothing else.",
  //     messages: [
  //       {
  //         role: "user",
  //         content: [{ type: "text", text: buildPrompt(candidate, topMatch) }],
  //       },
  //     ],
  //   }),
  // });

  // const data = (await response.json()) as AnthropicMessagesResponse;

  // if (!response.ok) {
  //   return NextResponse.json(
  //     {
  //       error: data.error?.message ?? "Anthropic request failed.",
  //     },
  //     { status: response.status },
  //   );
  // }

  // const rawText = data.content?.map((block) => block.text).join(" ").trim() ?? "";
  // const sentence = extractSingleSentence(rawText);
  const sentence = "Jane Smith is an exceptional candidate for the Consumer Brand Refresh ventureship, demonstrating a strong alignment of skills and traits that meet and exceed the requirements of the role.";

  return NextResponse.json({ sentence });
}
