// ============================================
// Credora - Credentials API Route
// ============================================

import { NextRequest, NextResponse } from "next/server";
import { getServiceSupabase } from "@/lib/supabase";
import {
  isValidSha256Hex,
  isValidSolanaWallet,
  parseCredentialType,
  parseIssuedAt,
  parseIssuerType,
  parseIssuerVerificationStatus,
  parseOptionalUrl,
  sanitizeStringArray,
  sanitizeText,
} from "@/lib/validation";

// Prevent static pre-rendering (requires env vars at runtime)
export const dynamic = "force-dynamic";

/**
 * GET /api/credentials
 * Supports:
 *   ?id=xxx              — Fetch single credential by ID
 *   ?wallet=xxx          — Fetch by issuer or recipient wallet
 *   ?recipient=xxx       — Fetch by recipient wallet only
 *   ?issuer=xxx          — Fetch by issuer wallet only
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    const wallet = searchParams.get("wallet");
    const recipient = searchParams.get("recipient");
    const issuer = searchParams.get("issuer");

    const supabase = getServiceSupabase();

    if (id) {
      const { data, error } = await supabase
        .from("credentials")
        .select("*")
        .eq("id", id)
        .single();

      if (error || !data) {
        return NextResponse.json(
          { success: false, error: "Credential not found" },
          { status: 404 }
        );
      }

      return NextResponse.json({ success: true, data });
    }

    if (recipient) {
      if (!isValidSolanaWallet(recipient)) {
        return NextResponse.json({ success: false, error: "Invalid recipient wallet" }, { status: 400 });
      }
      const { data, error } = await supabase
        .from("credentials")
        .select("*")
        .eq("recipient_wallet", recipient)
        .order("issued_at", { ascending: false });

      if (error) throw error;
      return NextResponse.json({ success: true, data: data || [] });
    }

    if (issuer) {
      if (!isValidSolanaWallet(issuer)) {
        return NextResponse.json({ success: false, error: "Invalid issuer wallet" }, { status: 400 });
      }
      const { data, error } = await supabase
        .from("credentials")
        .select("*")
        .eq("issuer_wallet", issuer)
        .order("issued_at", { ascending: false });

      if (error) throw error;
      return NextResponse.json({ success: true, data: data || [] });
    }

    if (wallet) {
      if (!isValidSolanaWallet(wallet)) {
        return NextResponse.json({ success: false, error: "Invalid wallet" }, { status: 400 });
      }
      const { data, error } = await supabase
        .from("credentials")
        .select("*")
        .or(`issuer_wallet.eq.${wallet},recipient_wallet.eq.${wallet}`)
        .order("issued_at", { ascending: false });

      if (error) throw error;
      return NextResponse.json({ success: true, data: data || [] });
    }

    return NextResponse.json(
      { success: false, error: "Provide 'wallet', 'id', 'recipient', or 'issuer' parameter" },
      { status: 400 }
    );
  } catch (error) {
    console.error("Credentials fetch error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch credentials" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/credentials
 * Save a new credential to Supabase after on-chain issuance
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const issuerWallet = sanitizeText(body.issuerWallet, 64);
    const recipientWallet = sanitizeText(body.recipientWallet, 64);
    const recipientName = sanitizeText(body.recipientName, 150);
    const issuerName = sanitizeText(body.issuerName, 150);
    const issuerOrganizationName = sanitizeText(body.issuerOrganizationName, 150);
    const issuerWebsite = parseOptionalUrl(body.issuerWebsite);
    const issuerType = parseIssuerType(body.issuerType);
    const issuerVerificationStatus = parseIssuerVerificationStatus(body.issuerVerificationStatus);
    const title = sanitizeText(body.title, 200);
    const credentialType = parseCredentialType(body.credentialType ?? body.type);
    const basicDescription = sanitizeText(body.basicDescription ?? body.description, 5000);
    const aiDescription = sanitizeText(body.aiDescription ?? body.professionalDescription, 5000);
    const linkedinSummary = sanitizeText(body.linkedinSummary, 3000);
    const skills = sanitizeStringArray(body.skills, 30, 64);
    const level = sanitizeText(body.level, 24).toLowerCase() || "intermediate";
    const credentialHash = sanitizeText(body.credentialHash, 64).toLowerCase();
    const transactionSignature = sanitizeText(body.transactionSignature, 200);
    const credentialPda = sanitizeText(body.credentialPda, 200);
    const programId = sanitizeText(body.programId, 80);
    const issuedAt = parseIssuedAt(body.issuedAt);

    // Validate required fields
    if (!issuerWallet || !recipientWallet || !title || !credentialHash) {
      return NextResponse.json(
        { success: false, error: "Missing required fields: issuerWallet, recipientWallet, title, credentialHash" },
        { status: 400 }
      );
    }

    if (!isValidSolanaWallet(issuerWallet) || !isValidSolanaWallet(recipientWallet)) {
      return NextResponse.json(
        { success: false, error: "Invalid Solana wallet address" },
        { status: 400 }
      );
    }

    if (!isValidSha256Hex(credentialHash)) {
      return NextResponse.json(
        { success: false, error: "credentialHash must be a valid SHA-256 hex string" },
        { status: 400 }
      );
    }

    const supabase = getServiceSupabase();

    const { data, error } = await supabase
      .from("credentials")
      .insert({
        issuer_wallet: issuerWallet,
        recipient_wallet: recipientWallet,
        recipient_name: recipientName,
          issuer_name: issuerName || issuerOrganizationName || "Unknown issuer",
          issuer_organization_name: issuerOrganizationName || issuerName || "Unknown issuer",
          issuer_website: issuerWebsite || "",
          issuer_type: issuerType,
          issuer_verification_status: issuerVerificationStatus,
          title,
          credential_type: credentialType,
          type: credentialType,
          basic_description: basicDescription,
          description: basicDescription,
          ai_description: aiDescription || null,
          professional_description: aiDescription || null,
          linkedin_summary: linkedinSummary || null,
          skills,
          level,
          credential_hash: credentialHash,
          transaction_signature: transactionSignature || null,
          credential_pda: credentialPda || null,
          program_id: programId || null,
          issued_at: issuedAt,
          status: "valid",
        })
      .select()
      .single();

    if (error) {
      throw error;
    }

    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error("Credential save error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to save credential" },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/credentials
 * Update credential status (for revocation)
 * Body: { id: string, status: "valid" | "revoked", issuerWallet: string }
 */
export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, status, issuerWallet } = body;

    if (!id || !status || !issuerWallet) {
      return NextResponse.json(
        { success: false, error: "Missing required fields: id, status, issuerWallet" },
        { status: 400 }
      );
    }

    if (!isValidSolanaWallet(String(issuerWallet))) {
      return NextResponse.json(
        { success: false, error: "Invalid issuer wallet" },
        { status: 400 }
      );
    }

    if (!["valid", "revoked"].includes(status)) {
      return NextResponse.json(
        { success: false, error: "Invalid status. Must be 'valid' or 'revoked'" },
        { status: 400 }
      );
    }

    const supabase = getServiceSupabase();

    // Only the issuer can revoke their own credentials
    const { data, error } = await supabase
      .from("credentials")
      .update({ status, updated_at: new Date().toISOString() })
      .eq("id", id)
      .eq("issuer_wallet", issuerWallet)
      .select()
      .single();

    if (error) throw error;

    if (!data) {
      return NextResponse.json(
        { success: false, error: "Credential not found or you are not the issuer" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error("Credential update error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update credential" },
      { status: 500 }
    );
  }
}
