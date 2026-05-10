// ============================================
// Credora - AI Generation API Route
// ============================================

import { NextRequest, NextResponse } from "next/server";
import type { AIGenerateRequest } from "@/types";
import { parseCredentialType, sanitizeStringArray, sanitizeText } from "@/lib/validation";

export const dynamic = "force-dynamic";

/**
 * POST /api/ai
 * Generates enhanced credential content using AI.
 * Returns strictly structured JSON.
 */
export async function POST(request: NextRequest) {
  try {
    const body: AIGenerateRequest = await request.json();
    const title = sanitizeText(body.title, 200);
    const type = parseCredentialType(body.type);
    const description = sanitizeText(body.description, 5000);
    const issuerName = sanitizeText(body.issuerName, 150);
    const recipientName = sanitizeText(body.recipientName, 150);
    const skills = sanitizeStringArray(body.skills, 20, 64);

    // Validate required fields
    if (!title || !description) {
      return NextResponse.json(
        { success: false, error: "Missing required fields: title, type, description" },
        { status: 400 }
      );
    }

    const prompt = buildPrompt({ title, type, description, issuerName, recipientName, skills });
    const aiResponse = await callAIProvider(prompt);
    const parsed = parseAIResponse(aiResponse);

    return NextResponse.json({ success: true, data: parsed });
  } catch (error) {
    console.error("AI generation error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to generate AI content" },
      { status: 500 }
    );
  }
}

/**
 * Build the prompt for the AI model
 */
function buildPrompt(data: AIGenerateRequest): string {
  return `You are a professional credential writer for Credora, a verified skill passport platform on Solana.

Given the following credential information, generate enhanced professional content.

CREDENTIAL INFO:
- Title: ${data.title}
- Type: ${data.type}
- Description: ${data.description}
- Issuer: ${data.issuerName}
- Recipient: ${data.recipientName}
${data.skills?.length ? `- Existing Skills: ${data.skills.join(", ")}` : ""}

GENERATE THE FOLLOWING (respond in valid JSON only, no markdown):
{
  "professionalDescription": "A polished 2-3 sentence professional description of this achievement",
  "skills": ["array", "of", "6-10", "relevant", "technical", "skills"],
  "linkedinSummary": "A one-paragraph LinkedIn-ready summary for the recipient (2-3 sentences)",
  "level": "Beginner" | "Intermediate" | "Advanced",
  "category": "one of: course, hackathon, certification, internship, project, workshop, award, other"
}

RULES:
- level must be exactly one of: "Beginner", "Intermediate", "Advanced" (capitalized)
- skills must be specific technical or professional skills (not generic)
- Return ONLY valid JSON, no explanations or markdown formatting`;
}

/**
 * Call the AI provider (OpenAI by default)
 */
async function callAIProvider(prompt: string): Promise<string> {
  const provider = (process.env.AI_PROVIDER || "openai").toLowerCase();
  const openaiApiKey = process.env.OPENAI_API_KEY;
  const groqApiKey = process.env.GROQ_API_KEY;

  if (!openaiApiKey && !groqApiKey) {
    throw new Error("No AI provider key configured");
  }

  const useGroq = provider === "groq" || (!openaiApiKey && !!groqApiKey);
  const endpoint = useGroq
    ? "https://api.groq.com/openai/v1/chat/completions"
    : "https://api.openai.com/v1/chat/completions";
  const model = useGroq
    ? process.env.GROQ_MODEL || "llama-3.1-8b-instant"
    : process.env.OPENAI_MODEL || "gpt-4o-mini";
  const apiKey = useGroq ? groqApiKey : openaiApiKey;

  if (!apiKey) {
    throw new Error(`Missing API key for provider: ${useGroq ? "groq" : "openai"}`);
  }

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
      max_tokens: 600,
    }),
    signal: AbortSignal.timeout(20000),
  });

  if (!response.ok) {
    throw new Error(`OpenAI API error: ${response.status}`);
  }

  const data = await response.json();
  return data.choices[0].message.content;
}

/**
 * Parse the AI response into strictly structured data
 */
function parseAIResponse(raw: string): {
  professionalDescription: string;
  skills: string[];
  linkedinSummary: string;
  level: "Beginner" | "Intermediate" | "Advanced";
  category: string;
} {
  try {
    // Clean up markdown code blocks if present
    const cleaned = raw.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
    const parsed = JSON.parse(cleaned);

    // Normalize level to strict values
    let level: "Beginner" | "Intermediate" | "Advanced" = "Intermediate";
    const rawLevel = (parsed.level || "").toLowerCase();
    if (rawLevel.includes("begin")) level = "Beginner";
    else if (rawLevel.includes("advan") || rawLevel.includes("expert")) level = "Advanced";
    else level = "Intermediate";

    return {
      professionalDescription: parsed.professionalDescription || "",
      skills: Array.isArray(parsed.skills) ? parsed.skills : [],
      linkedinSummary: parsed.linkedinSummary || "",
      level,
      category: parsed.category || "other",
    };
  } catch {
    // Return a safe fallback
    return {
      professionalDescription: raw,
      skills: [],
      linkedinSummary: "",
      level: "Intermediate",
      category: "other",
    };
  }
}
