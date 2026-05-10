// ============================================
// Credora - AI Service Client
// ============================================

import type { AIGenerateRequest, AIGeneratedContent } from "@/types";

/**
 * Call the AI API route to generate enhanced credential content
 */
export async function generateWithAI(
  data: AIGenerateRequest
): Promise<AIGeneratedContent> {
  const response = await fetch("/api/ai", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "AI generation failed");
  }

  const result = await response.json();
  return result.data as AIGeneratedContent;
}
