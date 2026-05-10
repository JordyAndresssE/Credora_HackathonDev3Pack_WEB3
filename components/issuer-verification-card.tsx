// ============================================
// Credora - IssuerVerificationCard Component
// Used on verification pages to show issuer trust level
// ============================================

import { ShieldCheck, ShieldX, Globe, Building, ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ISSUER_TYPE_LABELS } from "@/lib/constants";
import type { VerifiedIssuer, IssuerVerificationStatus } from "@/types";

interface IssuerVerificationCardProps {
  issuerName?: string;
  issuerWallet: string;
  issuerWebsite?: string;
  issuerType?: string;
  issuerVerificationStatus?: IssuerVerificationStatus;
  issuerData?: VerifiedIssuer | null;
}

export function IssuerVerificationCard({
  issuerName,
  issuerWallet,
  issuerWebsite,
  issuerType,
  issuerVerificationStatus,
  issuerData,
}: IssuerVerificationCardProps) {
  const isVerified =
    issuerVerificationStatus === "verified" || issuerData?.status === "verified";
  const displayName = issuerName || issuerData?.organization_name || "Organización";
  const displayWebsite = issuerWebsite || issuerData?.website;
  const displayType = issuerType || issuerData?.issuer_type;

  return (
    <div
      className={`rounded-3xl border p-6 ${
        isVerified
          ? "border-emerald-200 bg-emerald-50"
          : "border-slate-200 bg-white"
      } shadow-sm`}
    >
      {/* Header */}
      <div className="flex items-start gap-4 mb-5">
        <div
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-[1rem] ${
            isVerified ? "bg-emerald-100" : "bg-slate-100"
          }`}
        >
          <Building
            className={`h-6 w-6 ${isVerified ? "text-emerald-600" : "text-slate-500"}`}
          />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="text-lg font-bold text-slate-900">{displayName}</p>
            {isVerified ? (
                <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-200 border-none px-2.5 py-0.5 text-[10px] uppercase font-bold tracking-wider">
                  <ShieldCheck className="h-3.5 w-3.5 mr-1" />
                  Verificado
                </Badge>
              ) : (
                <Badge variant="outline" className="text-slate-500 border-slate-300 px-2.5 py-0.5 text-[10px] uppercase font-bold tracking-wider">
                  <ShieldX className="h-3.5 w-3.5 mr-1" />
                  Sin verificar
                </Badge>
              )}
          </div>

          {displayType && (
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mt-1">
              {ISSUER_TYPE_LABELS[displayType] || displayType}
            </p>
          )}
        </div>
      </div>

      {/* Details */}
      <div className="space-y-3 text-sm font-medium">
        <div className="flex items-center justify-between rounded-xl bg-white border border-slate-200 px-4 py-3 shadow-sm">
          <span className="text-slate-500 text-xs uppercase tracking-wider font-bold">Wallet</span>
          <code className="text-slate-900 font-mono text-xs">
            {issuerWallet.slice(0, 8)}...{issuerWallet.slice(-6)}
          </code>
        </div>

        {displayWebsite && (
          <div className="flex items-center justify-between rounded-xl bg-white border border-slate-200 px-4 py-3 shadow-sm">
              <span className="text-slate-500 text-xs uppercase tracking-wider font-bold">Sitio web</span>
            <a
              href={displayWebsite.startsWith("http") ? displayWebsite : `https://${displayWebsite}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-700 transition-colors"
            >
              <Globe className="h-4 w-4" />
              {displayWebsite.replace(/^https?:\/\//, "")}
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        )}

        {isVerified && (
          <div className="flex items-center gap-2 mt-4 rounded-xl bg-emerald-100 border border-emerald-200 px-4 py-3">
            <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
            <span className="text-emerald-800 font-bold text-sm">Verificado por el registro de Credora</span>
          </div>
        )}
      </div>
    </div>
  );
}
