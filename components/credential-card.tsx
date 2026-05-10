// ============================================
// Credora - CredentialCard Component
// Used in passport/wallet pages
// ============================================

import Link from "next/link";
import { ShieldCheck, CheckCircle2 } from "lucide-react";
import { formatDate } from "@/lib/utils";
import type { Credential } from "@/types";

interface CredentialCardProps {
  credential: Credential;
  showVerifyLink?: boolean;
}

export function CredentialCard({ credential, showVerifyLink = true }: CredentialCardProps) {
  const isVerifiedIssuer = credential.issuer_verification_status === "verified";
  const isValid = credential.status === "valid";
  const type = (credential.credential_type || credential.type || "other").toUpperCase();
  const issuerName = credential.issuer_organization_name || credential.issuer_name || "Emisor";

  // Determine card style based on type
  let bgClass = "bg-slate-900"; // Default dark
  let typeLabel = "CERTIFICADO";

  if (type === "COURSE") {
    bgClass = "bg-blue-600";
    typeLabel = "CURSO";
  } else if (type === "CERTIFICATION") {
    bgClass = "bg-indigo-600";
    typeLabel = "CERTIFICACION";
  } else if (type === "HACKATHON") {
    bgClass = "bg-black";
    typeLabel = "LOGRO";
  }

  return (
    <div
      className={`relative overflow-hidden rounded-[2rem] p-6 text-white shadow-xl transition-transform hover:-translate-y-1 ${
        isValid ? bgClass : "bg-red-900/80 opacity-75"
      }`}
    >
      {/* Background Glow / Effects could go here */}

      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-white/70">
            {typeLabel}
          </p>
          <h3 className="mb-1 text-2xl font-bold leading-tight tracking-tight text-white">
            {credential.title}
          </h3>
          <div className="flex items-center gap-1.5 text-sm font-medium text-white/90">
            <span>{issuerName}</span>
            {isVerifiedIssuer && (
              <CheckCircle2 className="h-4 w-4 text-white" />
            )}
          </div>
        </div>

        {/* Shield Icon */}
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/10 backdrop-blur-sm">
          <ShieldCheck className="h-6 w-6 text-white" />
        </div>
      </div>

      {/* Skills (if hackathon/achievement) */}
      {type === "HACKATHON" && credential.skills && credential.skills.length > 0 && (
        <div className="mt-8 flex flex-wrap gap-2">
          {credential.skills.slice(0, 4).map((skill) => (
            <span
              key={skill}
              className="rounded-full bg-white/10 px-4 py-1.5 text-sm font-medium text-white backdrop-blur-md"
            >
              {skill}
            </span>
          ))}
          {credential.skills.length > 4 && (
            <span className="rounded-full bg-white/10 px-4 py-1.5 text-sm font-medium text-white backdrop-blur-md">
              +{credential.skills.length - 4}
            </span>
          )}
        </div>
      )}

      {/* Footer Divider */}
      <div className="mt-12 mb-4 h-px w-full bg-white/20" />

      {/* Footer */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <div className="flex h-4 w-4 items-center justify-center rounded-full border border-white/50">
            <CheckCircle2 className="h-3 w-3 text-white/80" />
          </div>
          <span className="text-sm font-medium text-white/90">
            {credential.transaction_signature ? "Verificado en Solana" : "Verificación pendiente"}
          </span>
        </div>
        
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-white/90">
            {formatDate(credential.issued_at)}
          </span>
          {showVerifyLink && (
            <Link
              href={`/verify/${credential.id}`}
              className="group relative ml-2 flex h-8 items-center justify-center rounded-full bg-white px-4 text-xs font-bold text-slate-900 transition-colors hover:bg-slate-100"
            >
              Ver
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
