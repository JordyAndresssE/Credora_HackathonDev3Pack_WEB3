"use client";

// ============================================
// Credora - SkillPassportHeader Component
// Public passport profile header
// ============================================

import { Fingerprint, Shield, Share2, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { shortenAddress } from "@/lib/utils";

interface SkillPassportHeaderProps {
  wallet: string;
  recipientName: string;
  totalCredentials: number;
  verifiedSkills: number;
  verifiedIssuers: number;
  shareUrl: string;
  onShare?: () => void;
}

export function SkillPassportHeader({
  wallet,
  recipientName,
  totalCredentials,
  verifiedSkills,
  verifiedIssuers,
  shareUrl,
  onShare,
}: SkillPassportHeaderProps) {
  const handleShare = () => {
    if (onShare) {
      onShare();
      return;
    }
    if (navigator.share) {
      navigator.share({
        title: `Passport de ${recipientName} — Credora`,
        text: "Mira mis certificados verificados en Credora",
        url: shareUrl,
      });
    } else {
      navigator.clipboard.writeText(shareUrl);
    }
  };

  return (
    <div className="rounded-[2.5rem] overflow-hidden border border-slate-200 bg-white shadow-sm">
      {/* Gradient header */}
      <div className="bg-[#F8F9FA] p-8 sm:p-10 border-b border-slate-200">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
          {/* Avatar */}
          <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-[2rem] bg-blue-600 shadow-xl shadow-blue-600/20">
            <Fingerprint className="h-12 w-12 text-white" />
          </div>

          {/* Info */}
          <div className="flex-1 text-center sm:text-left mt-2">
            <h1 className="text-3xl font-extrabold text-slate-900">
              {recipientName || "Passport"}
            </h1>
            <p className="mt-1.5 text-sm font-mono font-medium text-slate-500">
              {shortenAddress(wallet, 8)}
            </p>
            <div className="mt-4 flex flex-wrap gap-2 justify-center sm:justify-start">
                <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-200 border-none px-3 py-1 text-xs">
                  <Shield className="h-3 w-3 mr-1" />
                  Passport verificado
                </Badge>
              {verifiedIssuers > 0 && (
                <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-200 border-none px-3 py-1 text-xs">
                  <ShieldCheck className="h-3 w-3 mr-1" />
                  {verifiedIssuers} emisor{verifiedIssuers !== 1 ? "es" : ""} verificado{verifiedIssuers !== 1 ? "s" : ""}
                </Badge>
              )}
            </div>
          </div>

          {/* Share button */}
          <button
            onClick={handleShare}
            className="shrink-0 flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-bold text-slate-700 hover:text-slate-900 hover:bg-slate-50 hover:border-slate-300 transition-all duration-200 shadow-sm mt-4 sm:mt-0"
          >
            <Share2 className="h-4 w-4" />
            Compartir
          </button>
        </div>

        {/* Stats row */}
        <div className="mt-10 grid grid-cols-3 gap-4">
          <div className="rounded-2xl bg-white border border-slate-200 p-4 text-center shadow-sm">
            <p className="text-3xl font-extrabold text-slate-900">{totalCredentials}</p>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mt-1">Certificados</p>
          </div>
          <div className="rounded-2xl bg-white border border-slate-200 p-4 text-center shadow-sm">
            <p className="text-3xl font-extrabold text-slate-900">{verifiedSkills}</p>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mt-1">Habilidades</p>
          </div>
          <div className="rounded-2xl bg-white border border-slate-200 p-4 text-center shadow-sm">
            <p className="text-3xl font-extrabold text-blue-600">{verifiedIssuers}</p>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mt-1">Emisores verificados</p>
          </div>
        </div>
      </div>
    </div>
  );
}
