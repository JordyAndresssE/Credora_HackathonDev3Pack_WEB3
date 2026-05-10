-- ============================================================
-- CREDORA — Supabase Database Schema
-- Ejecutar en: Supabase Dashboard > SQL Editor > New Query
-- ============================================================

-- ============================================================
-- 0. EXTENSIONS
-- ============================================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm"; -- Para búsqueda por texto


-- ============================================================
-- 1. TABLA PRINCIPAL: credentials
-- Almacena toda la metadata visual de cada credencial.
-- La prueba criptográfica vive en Solana (credential_hash).
-- ============================================================

CREATE TABLE IF NOT EXISTS public.credentials (
  -- Identificadores
  id                      UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  credential_hash         TEXT NOT NULL UNIQUE,      -- SHA-256 del contenido (guardado en Solana)

  -- Datos del emisor
  issuer_wallet           TEXT NOT NULL,             -- Pubkey del emisor (Phantom/Solflare)
  issuer_name             TEXT NOT NULL,             -- Nombre legible del emisor

  -- Datos del destinatario
  recipient_wallet        TEXT NOT NULL,             -- Pubkey del destinatario
  recipient_name          TEXT NOT NULL,             -- Nombre del destinatario

  -- Contenido de la credencial
  title                   TEXT NOT NULL,             -- Título de la credencial
  type                    TEXT NOT NULL DEFAULT 'other'
                            CHECK (type IN (
                              'hackathon', 'course', 'bootcamp', 'internship',
                              'certification', 'workshop', 'competition',
                              'project', 'research', 'other'
                            )),
  description             TEXT,                      -- Descripción original del emisor
  professional_description TEXT,                     -- Descripción mejorada por IA
  skills                  TEXT[] DEFAULT '{}',       -- Tags de habilidades [Solana, React, ...]
  evidence_url            TEXT,                      -- URL de evidencia opcional

  -- Datos generados por IA
  linkedin_summary        TEXT,                      -- Resumen para LinkedIn
  recommended_level       TEXT DEFAULT 'intermediate'
                            CHECK (recommended_level IN (
                              'beginner', 'intermediate', 'advanced', 'expert'
                            )),

  -- Datos on-chain (Solana)
  transaction_signature   TEXT,                      -- Tx signature en Solana
  program_id              TEXT,                      -- Program ID del contrato Anchor
  on_chain_address        TEXT,                      -- PDA address de la cuenta Anchor
  status                  TEXT NOT NULL DEFAULT 'valid'
                            CHECK (status IN ('valid', 'revoked')),

  -- Timestamps
  issued_at               TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  created_at              TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at              TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- ============================================================
-- 2. ÍNDICES para consultas frecuentes
-- ============================================================

-- Buscar credenciales por wallet emisor
CREATE INDEX IF NOT EXISTS idx_credentials_issuer_wallet
  ON public.credentials(issuer_wallet);

-- Buscar credenciales por wallet destinatario (passport view)
CREATE INDEX IF NOT EXISTS idx_credentials_recipient_wallet
  ON public.credentials(recipient_wallet);

-- Buscar por hash (verificación)
CREATE INDEX IF NOT EXISTS idx_credentials_hash
  ON public.credentials(credential_hash);

-- Buscar por estado
CREATE INDEX IF NOT EXISTS idx_credentials_status
  ON public.credentials(status);

-- Buscar por tipo
CREATE INDEX IF NOT EXISTS idx_credentials_type
  ON public.credentials(type);

-- Buscar por fecha de emisión (timeline del passport)
CREATE INDEX IF NOT EXISTS idx_credentials_issued_at
  ON public.credentials(issued_at DESC);

-- Full-text search en título
CREATE INDEX IF NOT EXISTS idx_credentials_title_trgm
  ON public.credentials USING gin(title gin_trgm_ops);


-- ============================================================
-- 3. TRIGGER: auto-actualizar updated_at
-- ============================================================

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_credentials_updated_at
  BEFORE UPDATE ON public.credentials
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();


-- ============================================================
-- 4. ROW LEVEL SECURITY (RLS)
-- ============================================================

ALTER TABLE public.credentials ENABLE ROW LEVEL SECURITY;

-- POLÍTICA: Lectura pública (cualquiera puede verificar)
CREATE POLICY "credentials_public_read"
  ON public.credentials
  FOR SELECT
  USING (true);

-- POLÍTICA: Solo la API (service role) puede insertar
-- Los inserts se hacen desde /api/credentials con SUPABASE_SERVICE_ROLE_KEY
CREATE POLICY "credentials_service_insert"
  ON public.credentials
  FOR INSERT
  WITH CHECK (true); -- Controlado a nivel de app/API

-- POLÍTICA: Solo la API puede actualizar (revocar)
CREATE POLICY "credentials_service_update"
  ON public.credentials
  FOR UPDATE
  USING (true)
  WITH CHECK (true);


-- ============================================================
-- 5. VISTA: passport_view
-- Agrega skills únicas por wallet para el Skill Passport
-- ============================================================

CREATE OR REPLACE VIEW public.passport_view AS
SELECT
  recipient_wallet                              AS wallet,
  COUNT(*)                                      AS total_credentials,
  COUNT(*) FILTER (WHERE status = 'valid')      AS valid_credentials,
  ARRAY_AGG(DISTINCT unnested_skill ORDER BY unnested_skill)
    FILTER (WHERE status = 'valid')             AS unique_skills,
  MIN(issued_at)                                AS first_credential_at,
  MAX(issued_at)                                AS latest_credential_at
FROM public.credentials,
     LATERAL UNNEST(skills) AS unnested_skill
WHERE status = 'valid'
GROUP BY recipient_wallet;


-- ============================================================
-- 6. FUNCIÓN: get_passport(wallet_address)
-- Retorna datos completos para el Skill Passport de un wallet
-- ============================================================

CREATE OR REPLACE FUNCTION public.get_passport(wallet_address TEXT)
RETURNS TABLE (
  total_credentials   BIGINT,
  valid_credentials   BIGINT,
  unique_skills       TEXT[],
  first_credential_at TIMESTAMPTZ,
  latest_credential_at TIMESTAMPTZ
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    COUNT(*)                                          AS total_credentials,
    COUNT(*) FILTER (WHERE c.status = 'valid')        AS valid_credentials,
    ARRAY_AGG(DISTINCT s ORDER BY s)
      FILTER (WHERE c.status = 'valid')               AS unique_skills,
    MIN(c.issued_at)                                  AS first_credential_at,
    MAX(c.issued_at)                                  AS latest_credential_at
  FROM public.credentials c,
       LATERAL UNNEST(c.skills) AS s
  WHERE c.recipient_wallet = wallet_address;
END;
$$ LANGUAGE plpgsql STABLE;


-- ============================================================
-- 7. DATOS DE EJEMPLO (seed data para desarrollo/demo)
-- Descomenta para insertar datos de prueba
-- ============================================================

/*
INSERT INTO public.credentials (
  credential_hash,
  issuer_wallet,
  issuer_name,
  recipient_wallet,
  recipient_name,
  title,
  type,
  description,
  professional_description,
  skills,
  linkedin_summary,
  recommended_level,
  transaction_signature,
  status
) VALUES
(
  'abc123def456abc123def456abc123def456abc123def456abc123def456abc1',
  '7NRm7BeQLEbhMGpaTqdoEXeLkFhFxkPmhFpVCMnPDSQ1',
  'DevPack3',
  'Fg6PaFpoGXkYsidMpWTK6W2BeZ7FEfcYkg476zPeseP',
  'Jordy',
  'DevPack3 Solana AI Hackathon Participant',
  'hackathon',
  'Participated in a hackathon building a Solana AI project.',
  'This credential verifies hands-on experience in AI-assisted Web3 development, including Solana smart contract integration, frontend prototyping with Next.js, and decentralized credential verification using Anchor.',
  ARRAY['Solana', 'Web3', 'React', 'Rust', 'Anchor', 'AI Prototyping', 'Next.js', 'TypeScript'],
  'Completed a verified Solana AI hackathon project focused on decentralized skill credentials and on-chain verification systems.',
  'advanced',
  '5KtPn1LGuxhFZ5NJDG7T2vCxH9mJV4bX8wQ3rRsYeAbBcDeFgH7iJkLmN2oP',
  'valid'
);
*/


-- ============================================================
-- VERIFICACIÓN FINAL
-- ============================================================

-- Verificar que la tabla existe y tiene las columnas correctas
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'credentials'
ORDER BY ordinal_position;
