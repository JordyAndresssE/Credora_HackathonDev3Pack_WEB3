// ============================================
// Credora - Credential Hash API Route
// ============================================

import { NextRequest, NextResponse } from "next/server";
import { parseCredentialType, parseIssuedAt, sanitizeStringArray, sanitizeText, isValidSolanaWallet } from "@/lib/validation";

/**
 * POST /api/hash
 * Generates a deterministic SHA-256 hash for credential data.
 * Uses: issuer_wallet, recipient_wallet, title, credential_type,
 *       ai_description, skills, issued_at
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const {
      issuerWallet,
      recipientWallet,
      title,
      credentialType,
      aiDescription,
      skills,
      issuedAt,
    } = body;

    if (!issuerWallet || !recipientWallet || !title) {
      return NextResponse.json(
        { success: false, error: "Missing required fields: issuerWallet, recipientWallet, title" },
        { status: 400 }
      );
    }

    if (!isValidSolanaWallet(issuerWallet) || !isValidSolanaWallet(recipientWallet)) {
      return NextResponse.json(
        { success: false, error: "Invalid Solana wallet address" },
        { status: 400 }
      );
    }

    const normalizedIssuedAt = parseIssuedAt(issuedAt);

    const payload = JSON.stringify({
      issuer: sanitizeText(issuerWallet, 64),
      recipient: sanitizeText(recipientWallet, 64),
      title: sanitizeText(title, 200),
      credential_type: parseCredentialType(credentialType),
      ai_description: sanitizeText(aiDescription, 5000),
      skills: [...sanitizeStringArray(skills, 30, 64)].sort(),
      issued_at: normalizedIssuedAt,
    });

    const encoder = new TextEncoder();
    const data = encoder.encode(payload);
    const hashBuffer = await crypto.subtle.digest("SHA-256", data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");

    return NextResponse.json({
      success: true,
      data: { hash: hashHex, issuedAt: normalizedIssuedAt },
    });
  } catch (error) {
    console.error("Hash generation error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to generate hash" },
      { status: 500 }
    );
  }
}
