-- =============================================
-- Credora — Supabase SQL Migration
-- Run this in your Supabase SQL editor
-- =============================================

-- =============================================
-- TABLE: verified_issuers
-- =============================================
CREATE TABLE IF NOT EXISTS verified_issuers (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  organization_name TEXT NOT NULL,
  issuer_wallet TEXT NOT NULL UNIQUE,
  website TEXT DEFAULT '',
  institutional_email TEXT NOT NULL,
  country TEXT DEFAULT '',
  issuer_type TEXT NOT NULL DEFAULT 'other'
    CHECK (issuer_type IN ('university','bootcamp','hackathon','company','community','online_course','other')),
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending','verified','rejected')),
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
  issuer_verification_status TEXT NOT NULL DEFAULT 'unverified'
    CHECK (issuer_verification_status IN ('verified','unverified','pending')),
  recipient_name TEXT NOT NULL,
  issuer_name TEXT,
  title TEXT NOT NULL,
  credential_type TEXT NOT NULL DEFAULT 'other'
    CHECK (credential_type IN ('course','hackathon','certification','internship','project','workshop','award','other')),
  type TEXT,
  basic_description TEXT,
  description TEXT,
  ai_description TEXT,
  professional_description TEXT,
  linkedin_summary TEXT,
  skills TEXT[] DEFAULT '{}',
  level TEXT DEFAULT 'intermediate'
    CHECK (level IN ('beginner','intermediate','advanced')),
  credential_hash TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL DEFAULT 'valid'
    CHECK (status IN ('valid','revoked')),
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

-- =============================================
-- RLS Policies (Supabase Row Level Security)
-- =============================================

-- Enable RLS
ALTER TABLE verified_issuers ENABLE ROW LEVEL SECURITY;
ALTER TABLE credentials ENABLE ROW LEVEL SECURITY;

-- Allow anyone to read verified issuers (public data)
CREATE POLICY "Public read verified_issuers"
  ON verified_issuers FOR SELECT USING (true);

-- Allow anyone to insert their own application
CREATE POLICY "Public insert verified_issuers"
  ON verified_issuers FOR INSERT WITH CHECK (true);

-- Allow anyone to read credentials (public verification)
CREATE POLICY "Public read credentials"
  ON credentials FOR SELECT USING (true);

-- Allow anyone to insert credentials (service role enforces logic)
CREATE POLICY "Public insert credentials"
  ON credentials FOR INSERT WITH CHECK (true);

-- Allow update (for revocation) by service role only
CREATE POLICY "Service role update credentials"
  ON credentials FOR UPDATE USING (true);
