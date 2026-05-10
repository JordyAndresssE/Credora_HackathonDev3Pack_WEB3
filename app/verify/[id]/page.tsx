// ============================================================
// Credora — Verify Credential Detail Page
// Shows two trust layers: Solana on-chain + Credora issuer registry
// ============================================================

import Link from "next/link";
import {
  ShieldCheck, ShieldX, ExternalLink, User, Building,
  Calendar, Fingerprint,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { IssuerVerificationCard } from "@/components/issuer-verification-card";
import { CredentialVerificationCard } from "@/components/credential-verification-card";
import { createClient } from "@supabase/supabase-js";
import { formatDate } from "@/lib/utils";
import { CREDENTIAL_TYPE_LABELS } from "@/lib/constants";
import type { Credential, VerifiedIssuer } from "@/types";

interface VerifyDetailPageProps {
  params: Promise<{ id: string }>;
}

async function getCredential(id: string): Promise<Credential | null> {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !supabaseKey) return null;
  try {
    const supabase = createClient(supabaseUrl, supabaseKey);
    const { data } = await supabase.from("credentials").select("*").eq("id", id).single();
    return data;
  } catch { return null; }
}

async function getIssuerData(wallet: string): Promise<VerifiedIssuer | null> {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !supabaseKey) return null;
  try {
    const supabase = createClient(supabaseUrl, supabaseKey);
    const { data } = await supabase.from("verified_issuers").select("*").eq("issuer_wallet", wallet).single();
    return data;
  } catch { return null; }
}

export default async function VerifyDetailPage({ params }: VerifyDetailPageProps) {
  const { id } = await params;
  const credential = await getCredential(id);
  const issuerData = credential ? await getIssuerData(credential.issuer_wallet) : null;

  const isValid = credential?.status === "valid";
  const type = credential?.credential_type || credential?.type || "other";
  const issuerName = credential?.issuer_organization_name || credential?.issuer_name || "Organización";
  const description = credential?.ai_description || credential?.professional_description || credential?.basic_description || credential?.description;

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 lg:px-8">

      {/* ---- Big Status Banner ---- */}
      <div className={`rounded-2xl border mb-6 overflow-hidden ${
        credential
          ? isValid ? "border-emerald-200" : "border-red-200"
          : "border-slate-200"
      }`}>
        <div className={`p-8 text-center ${
          credential
            ? isValid ? "bg-gradient-to-r from-emerald-50 to-blue-50" : "bg-gradient-to-r from-red-50 to-orange-50"
            : "bg-gradient-to-r from-slate-100 to-slate-50"
        }`}>
          <div className={`mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full border-2 ${
            credential
              ? isValid ? "bg-emerald-50 border-emerald-300 animate-pulse-glow" : "bg-red-50 border-red-300"
              : "bg-slate-100 border-slate-300"
           }`}>
            {credential
              ? isValid ? <ShieldCheck className="h-10 w-10 text-emerald-600" /> : <ShieldX className="h-10 w-10 text-red-600" />
              : <ShieldX className="h-10 w-10 text-slate-500" />}
          </div>

          {credential ? (
            <>
              <h1 className={`text-2xl font-bold ${isValid ? "text-emerald-700" : "text-red-700"}`}>
                {isValid ? "✅ Certificado verificado" : "⛔ Certificado revocado"}
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                {isValid ? "Registrado y válido en Solana Devnet" : "Este certificado fue revocado por el emisor"}
              </p>

              {/* Trust layers */}
              <div className="flex justify-center gap-3 mt-4 flex-wrap">
                <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium border ${isValid ? "bg-emerald-50 border-emerald-200 text-emerald-700" : "bg-red-50 border-red-200 text-red-700"}`}>
                  <ShieldCheck className="h-3 w-3" />Solana {isValid ? "válido" : "revocado"}
                </span>
                {(issuerData?.status === "verified" || credential.issuer_verification_status === "verified") ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
                    <Building className="h-3 w-3" />Emisor verificado
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                    <Building className="h-3 w-3" />Emisor sin verificar
                  </span>
                )}
              </div>
            </>
          ) : (
            <>
              <h1 className="text-2xl font-bold text-slate-900">Certificado no encontrado</h1>
              <p className="mt-1 text-sm text-slate-500">No encontramos un certificado con este ID: <code className="text-xs text-slate-700">{id}</code></p>
            </>
          )}
        </div>

        {credential && (
          <div className="p-6 space-y-6">
            {/* Title & Type */}
            <div>
              <div className="flex items-center gap-2 mb-2 flex-wrap">
                <Badge variant={isValid ? "success" : "destructive"}>{credential.status.toUpperCase()}</Badge>
                <Badge variant="outline">{CREDENTIAL_TYPE_LABELS[type] || type}</Badge>
                {credential.level && <Badge variant="default">{credential.level}</Badge>}
              </div>
              <h2 className="text-xl font-bold text-slate-900">{credential.title}</h2>
            </div>

            <Separator />

            {/* Recipient & Issuer */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50">
                  <User className="h-4 w-4 text-blue-700" />
                </div>
                <div>
                  <p className="text-[10px] text-slate-500 uppercase tracking-widest">Receptor</p>
                  <p className="font-semibold text-slate-900">{credential.recipient_name}</p>
                  <p className="text-xs text-slate-500 font-mono">{credential.recipient_wallet.slice(0, 6)}...{credential.recipient_wallet.slice(-4)}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100">
                  <Building className="h-4 w-4 text-slate-700" />
                </div>
                <div>
                  <p className="text-[10px] text-slate-500 uppercase tracking-widest">Emisor</p>
                  <p className="font-semibold text-slate-900">{issuerName}</p>
                  <p className="text-xs text-slate-500 font-mono">{credential.issuer_wallet.slice(0, 6)}...{credential.issuer_wallet.slice(-4)}</p>
                </div>
              </div>
            </div>

            {/* Description */}
            {description && (
              <>
                <Separator />
                <div>
                  <p className="text-[10px] text-slate-500 uppercase tracking-widest mb-2">Descripción</p>
                  <p className="text-sm leading-relaxed text-slate-600">{description}</p>
                </div>
              </>
            )}

            {/* Skills */}
            {credential.skills && credential.skills.length > 0 && (
              <div>
                <p className="text-[10px] text-slate-500 uppercase tracking-widest mb-3">Habilidades verificadas</p>
                <div className="flex flex-wrap gap-2">
                  {credential.skills.map((skill: string) => (
                    <Badge key={skill} variant="skill">{skill}</Badge>
                  ))}
                </div>
              </div>
            )}

            {/* LinkedIn Summary */}
            {(credential.linkedin_summary) && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-[10px] text-slate-500 uppercase tracking-widest mb-2">💼 Resumen para LinkedIn</p>
                <p className="text-sm italic text-slate-600">&ldquo;{credential.linkedin_summary}&rdquo;</p>
              </div>
            )}

            <Separator />

            {/* Issue date */}
            <div className="flex items-center gap-2 text-sm">
              <Calendar className="h-4 w-4 text-slate-500" />
              <span className="text-slate-500">Emitido el {formatDate(credential.issued_at)}</span>
            </div>

            <Separator />

            {/* Trust Layer 1: Issuer Verification */}
            <div>
              <p className="text-[10px] text-slate-500 uppercase tracking-widest mb-3">Capa de confianza 1 — Emisor</p>
              <IssuerVerificationCard
                issuerName={issuerName}
                issuerWallet={credential.issuer_wallet}
                issuerWebsite={credential.issuer_website || issuerData?.website}
                issuerType={credential.issuer_type || issuerData?.issuer_type}
                issuerVerificationStatus={
                  (issuerData?.status === "verified" || credential.issuer_verification_status === "verified")
                    ? "verified" : "unverified"
                }
                issuerData={issuerData}
              />
            </div>

            {/* Trust Layer 2: On-chain Verification */}
            <div>
              <p className="text-[10px] text-slate-500 uppercase tracking-widest mb-3">Capa de confianza 2 — Blockchain</p>
              <CredentialVerificationCard
                status={credential.status}
                credentialHash={credential.credential_hash}
                transactionSignature={credential.transaction_signature}
                credentialPda={credential.credential_pda || credential.on_chain_address}
                programId={credential.program_id}
              />
            </div>

            {/* Passport link */}
            <Link
              href={`/passport/${credential.recipient_wallet}`}
              className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-4 transition-colors hover:bg-slate-100"
            >
              <div>
                <p className="flex items-center gap-1.5 text-sm font-medium text-slate-900">
                  <Fingerprint className="h-4 w-4 text-blue-700" />Ver passport del titular
                </p>
                <p className="text-xs text-slate-500">Ver todos los certificados de esta wallet</p>
              </div>
              <ExternalLink className="h-4 w-4 text-slate-500" />
            </Link>
          </div>
        )}
      </div>

      {/* Share URL */}
      {credential && (
        <p className="text-center text-xs text-slate-500">
          Compartir:{" "}
          <code className="text-blue-700">
            {process.env.NEXT_PUBLIC_APP_URL || "https://credora.app"}/verify/{id}
          </code>
        </p>
      )}
    </div>
  );
}
