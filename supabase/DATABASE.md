# Credora — Supabase Database Reference

> **Para ejecutar:** Supabase Dashboard → SQL Editor → pega el contenido de `supabase/schema.sql`

---

## 📋 Tabla: `credentials`

La tabla central de Credora. Guarda toda la metadata visual. La prueba criptográfica vive en **Solana** (campo `credential_hash`).

| Columna | Tipo | Nullable | Default | Descripción |
|---|---|---|---|---|
| `id` | `UUID` | NO | `gen_random_uuid()` | PK auto-generado |
| `credential_hash` | `TEXT` | NO | — | SHA-256 único, **guardado en Solana** |
| `issuer_wallet` | `TEXT` | NO | — | Pubkey del emisor (Phantom/Solflare) |
| `issuer_name` | `TEXT` | NO | — | Nombre legible del emisor |
| `recipient_wallet` | `TEXT` | NO | — | Pubkey del destinatario |
| `recipient_name` | `TEXT` | NO | — | Nombre del destinatario |
| `title` | `TEXT` | NO | — | Título de la credencial |
| `type` | `TEXT` | NO | `'other'` | Enum: `hackathon`, `course`, `bootcamp`, `internship`, `certification`, `workshop`, `competition`, `project`, `research`, `other` |
| `description` | `TEXT` | YES | — | Descripción original del emisor |
| `professional_description` | `TEXT` | YES | — | Descripción mejorada por IA |
| `skills` | `TEXT[]` | NO | `'{}'` | Array de skills: `['Solana', 'React', ...]` |
| `evidence_url` | `TEXT` | YES | — | URL de evidencia opcional |
| `linkedin_summary` | `TEXT` | YES | — | Resumen para LinkedIn (generado por IA) |
| `recommended_level` | `TEXT` | NO | `'intermediate'` | Enum: `beginner`, `intermediate`, `advanced`, `expert` |
| `transaction_signature` | `TEXT` | YES | — | Tx signature en Solana Devnet |
| `program_id` | `TEXT` | YES | — | Program ID del contrato Anchor |
| `on_chain_address` | `TEXT` | YES | — | PDA address de la cuenta Anchor |
| `status` | `TEXT` | NO | `'valid'` | Enum: `valid` \| `revoked` |
| `issued_at` | `TIMESTAMPTZ` | NO | `NOW()` | Fecha de emisión |
| `created_at` | `TIMESTAMPTZ` | NO | `NOW()` | Fecha de creación en DB |
| `updated_at` | `TIMESTAMPTZ` | NO | `NOW()` | Auto-actualizado por trigger |

---

## 🔍 Índices

| Índice | Columna | Propósito |
|---|---|---|
| `idx_credentials_issuer_wallet` | `issuer_wallet` | Buscar credenciales emitidas por un wallet |
| `idx_credentials_recipient_wallet` | `recipient_wallet` | Passport: todas las credenciales de un wallet |
| `idx_credentials_hash` | `credential_hash` | Verificación rápida por hash |
| `idx_credentials_status` | `status` | Filtrar válidas vs revocadas |
| `idx_credentials_type` | `type` | Filtrar por tipo |
| `idx_credentials_issued_at` | `issued_at DESC` | Timeline cronológico |
| `idx_credentials_title_trgm` | `title` (GIN trigram) | Búsqueda full-text en título |

---

## 🔒 Row Level Security (RLS)

| Política | Operación | Regla |
|---|---|---|
| `credentials_public_read` | `SELECT` | Cualquiera puede leer (verificación pública) |
| `credentials_service_insert` | `INSERT` | Solo vía API con `SUPABASE_SERVICE_ROLE_KEY` |
| `credentials_service_update` | `UPDATE` | Solo vía API con `SUPABASE_SERVICE_ROLE_KEY` |

---

## 👁️ Vista: `passport_view`

Agrega skills únicas por wallet. Usada para la página del Skill Passport.

```sql
SELECT * FROM passport_view WHERE wallet = 'TU_WALLET';
```

**Columnas:** `wallet`, `total_credentials`, `valid_credentials`, `unique_skills[]`, `first_credential_at`, `latest_credential_at`

---

## ⚙️ Función: `get_passport(wallet_address)`

```sql
SELECT * FROM get_passport('TU_WALLET_ADDRESS');
```

Retorna: `total_credentials`, `valid_credentials`, `unique_skills[]`, `first_credential_at`, `latest_credential_at`

---

## 🔌 Clientes Supabase en el Código

```typescript
// Browser (anon key) — lib/supabase.ts
import { getSupabase } from '@/lib/supabase';
const supabase = getSupabase();

// Server/API routes (service role) — lib/supabase.ts
import { getServiceSupabase } from '@/lib/supabase';
const supabase = getServiceSupabase();
```

### Queries frecuentes

```typescript
// Obtener credenciales de un recipient (Passport)
const { data } = await supabase
  .from('credentials')
  .select('*')
  .eq('recipient_wallet', wallet)
  .eq('status', 'valid')
  .order('issued_at', { ascending: false });

// Verificar por credential_hash
const { data } = await supabase
  .from('credentials')
  .select('*')
  .eq('credential_hash', hash)
  .single();

// Verificar por ID (URL pública /verify/[id])
const { data } = await supabase
  .from('credentials')
  .select('*')
  .eq('id', id)
  .single();

// Revocar una credencial
const { data } = await supabase
  .from('credentials')
  .update({ status: 'revoked' })
  .eq('credential_hash', hash)
  .eq('issuer_wallet', issuerWallet);
```

---

## 🌱 Variables de Entorno Requeridas

```env
# .env.local
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1...   # Solo en el servidor/API
```
