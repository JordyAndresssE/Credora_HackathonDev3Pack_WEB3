// ============================================
// Credora - Verified Issuers API Route
// ============================================

import { NextRequest, NextResponse } from "next/server";
import { getServiceSupabase } from "@/lib/supabase";
import { isValidSolanaWallet, parseIssuerType, parseOptionalUrl, sanitizeText } from "@/lib/validation";
import { verifyWithSheerID } from "@/lib/sheerid";

export const dynamic = "force-dynamic";

/**
 * GET /api/issuers?wallet=xxx
 * Check if a wallet is a verified issuer
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const wallet = searchParams.get("wallet");

    if (!wallet) {
      return NextResponse.json(
        { success: false, error: "Provide 'wallet' parameter" },
        { status: 400 }
      );
    }

    if (!isValidSolanaWallet(wallet)) {
      return NextResponse.json(
        { success: false, error: "Invalid wallet" },
        { status: 400 }
      );
    }

    const supabase = getServiceSupabase();

    const { data, error } = await supabase
      .from("verified_issuers")
      .select("*")
      .eq("issuer_wallet", wallet)
      .single();

    if (error || !data) {
      return NextResponse.json({
        success: true,
        data: null,
        isVerified: false,
      });
    }

    return NextResponse.json({
      success: true,
      data,
      isVerified: data.status === "verified",
    });
  } catch (error) {
    console.error("Issuer fetch error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch issuer" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/issuers
 * Submit an issuer verification application
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const organizationName = sanitizeText(body.organizationName, 150);
    const issuerWallet = sanitizeText(body.issuerWallet, 64);
    const website = parseOptionalUrl(body.website);
    const institutionalEmail = sanitizeText(body.institutionalEmail, 200).toLowerCase();
    const country = sanitizeText(body.country, 80);
    const issuerType = parseIssuerType(body.issuerType);

    if (!organizationName || !issuerWallet || !institutionalEmail) {
      return NextResponse.json(
        { success: false, error: "Missing required fields" },
        { status: 400 }
      );
    }

    if (!isValidSolanaWallet(issuerWallet)) {
      return NextResponse.json(
        { success: false, error: "Invalid issuer wallet" },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(institutionalEmail)) {
      return NextResponse.json(
        { success: false, error: "Invalid institutional email" },
        { status: 400 }
      );
    }

    const supabase = getServiceSupabase();

    // Check if already applied
    const { data: existing } = await supabase
      .from("verified_issuers")
      .select("id, status")
      .eq("issuer_wallet", issuerWallet)
      .single();

    if (existing) {
      return NextResponse.json({
        success: false,
        error: `Application already exists with status: ${existing.status}`,
        existingStatus: existing.status,
      }, { status: 409 });
    }

    // Attempt SheerID Verification
    const sheerIdResult = await verifyWithSheerID({
      email: institutionalEmail,
      organizationName: organizationName,
    });

    const initialStatus = sheerIdResult.isVerified ? "verified" : "pending";

    const { data, error } = await supabase
      .from("verified_issuers")
      .insert({
        organization_name: organizationName,
        issuer_wallet: issuerWallet,
          website: website || "",
          institutional_email: institutionalEmail,
          country: country || "",
          issuer_type: issuerType,
        status: initialStatus,
      })
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error("Issuer application error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to submit application" },
      { status: 500 }
    );
  }
}
