// ============================================
// Credora - Supabase Client
// ============================================

import { createClient, SupabaseClient } from "@supabase/supabase-js";

/**
 * Supabase client for browser-side operations
 * Lazy-initialized to prevent build-time errors when env vars are missing
 */
let _supabase: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient {
  if (!_supabase) {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseAnonKey) {
      throw new Error(
        "Missing Supabase environment variables. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local"
      );
    }

    _supabase = createClient(supabaseUrl, supabaseAnonKey);
  }
  return _supabase;
}

/**
 * Supabase client for server-side operations (API routes)
 * Uses the service role key for elevated access
 */
export function getServiceSupabase(): SupabaseClient {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceKey) {
    throw new Error(
      "Missing Supabase server environment variables. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY."
    );
  }

  return createClient(supabaseUrl, serviceKey);
}

// ============================================
// Database Schema Reference (Supabase SQL)
// Run these in your Supabase SQL editor
// ============================================

/*
-- =============================================
-- TABLE: verified_issuers
-- =============================================
CREATE TABLE IF NOT EXISTS verified_issuers (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  organization_name TEXT NOT NULL,
  issuer_wallet TEXT NOT NULL UNIQUE,
  website TEXT,
  institutional_email TEXT NOT NULL,
  country TEXT,
  issuer_type TEXT NOT NULL DEFAULT 'other',
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_issuers_wallet ON verified_issuers(issuer_wallet);
CREATE INDEX IF NOT EXISTS idx_issuers_status ON verified_issuers(status);

-- =============================================
-- TABLE: credentials
-- =============================================
CREATE TABLE IF NOT EXISTS credentials (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  credential_pda TEXT,
  transaction_signature TEXT,
  issuer_wallet TEXT NOT NULL,
  recipient_wallet TEXT NOT NULL,
  issuer_organization_name TEXT,
  issuer_website TEXT,
  issuer_type TEXT,
  issuer_verification_status TEXT NOT NULL DEFAULT 'unverified',
  recipient_name TEXT NOT NULL,
  issuer_name TEXT,
  title TEXT NOT NULL,
  credential_type TEXT NOT NULL DEFAULT 'other',
  type TEXT,
  basic_description TEXT,
  description TEXT,
  ai_description TEXT,
  professional_description TEXT,
  linkedin_summary TEXT,
  skills TEXT[] DEFAULT '{}',
  level TEXT DEFAULT 'intermediate',
  credential_hash TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL DEFAULT 'valid',
  issued_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  evidence_url TEXT,
  program_id TEXT,
  on_chain_address TEXT,
  recommended_level TEXT
);

CREATE INDEX IF NOT EXISTS idx_credentials_issuer ON credentials(issuer_wallet);
CREATE INDEX IF NOT EXISTS idx_credentials_recipient ON credentials(recipient_wallet);
CREATE INDEX IF NOT EXISTS idx_credentials_hash ON credentials(credential_hash);
CREATE INDEX IF NOT EXISTS idx_credentials_status ON credentials(status);
*/
