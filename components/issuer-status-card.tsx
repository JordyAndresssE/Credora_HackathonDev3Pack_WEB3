"use client";
// ============================================
// Credora - IssuerStatusCard Component
// Shows connected wallet's issuer verification status
// ============================================

import { useEffect, useState } from "react";
import Link from "next/link";
import { Shield, ShieldAlert, Loader2, ChevronRight, Building } from "lucide-react";
import type { VerifiedIssuer } from "@/types";

interface IssuerStatusCardProps {
  issuerWallet: string;
}

export function IssuerStatusCard({ issuerWallet }: IssuerStatusCardProps) {
  const [issuer, setIssuer] = useState<VerifiedIssuer | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!issuerWallet) return;
    queueMicrotask(() => setLoading(true));
    fetch(`/api/issuers?wallet=${issuerWallet}`)
      .then((r) => r.json())
      .then((res) => {
        setIssuer(res.data || null);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [issuerWallet]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center rounded-[2rem] bg-blue-50/50 p-10">
        <Loader2 className="h-8 w-8 animate-spin text-blue-400" />
      </div>
    );
  }

  const isVerified = issuer?.status === "verified";
  const isPending = issuer?.status === "pending";

  if (isVerified) {
    return (
      <div className="flex flex-col gap-6">
        <div className="flex flex-col items-center text-center rounded-[2rem] bg-[#F0F4FA] p-8 md:p-10 shadow-sm border border-white">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-white shadow-sm">
            <Shield className="h-8 w-8 text-blue-600" />
          </div>
          
          <h2 className="mb-3 text-xl font-bold text-slate-900 md:text-2xl">
            Emisor verificado
          </h2>
          
          <p className="max-w-xs text-sm leading-relaxed text-slate-600">
            Esta wallet fue validada por Credora. Los certificados emitidos desde aquí aparecerán con más confianza.
          </p>
        </div>

        <Link
          href="/issue"
          className="group flex h-14 w-full items-center justify-center gap-2 rounded-full bg-[#1A1D2D] px-8 text-sm font-semibold text-white transition-transform hover:scale-[1.02] active:scale-95"
        >
          Emitir ahora
          <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>
    );
  }

  if (isPending) {
    return (
      <div className="flex flex-col items-center text-center rounded-[2rem] bg-orange-50/50 p-8 shadow-sm border border-white">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-white shadow-sm">
          <Loader2 className="h-8 w-8 animate-spin text-orange-500" />
        </div>
        
          <h2 className="mb-3 text-xl font-bold text-slate-900">
            Revisión pendiente
          </h2>
        
          <p className="max-w-xs text-sm leading-relaxed text-slate-600">
            La solicitud de esta organización sigue en revisión.
          </p>
      </div>
    );
  }

  // Not verified
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col items-center text-center rounded-[2rem] bg-slate-100 p-8 shadow-sm border border-white">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-white shadow-sm">
          <ShieldAlert className="h-8 w-8 text-slate-400" />
        </div>
        
        <h2 className="mb-3 text-xl font-bold text-slate-900">
          Emisor sin verificación
        </h2>
        
        <p className="max-w-xs text-sm leading-relaxed text-slate-600">
          Puedes emitir certificados, pero al verificar tu organización darás más confianza al receptor.
        </p>
      </div>

      <Link
        href="/issuer"
        className="group flex h-14 w-full items-center justify-center gap-2 rounded-full bg-blue-600 px-8 text-sm font-semibold text-white transition-transform hover:scale-[1.02] active:scale-95 shadow-lg shadow-blue-600/20"
      >
        <Building className="h-4 w-4" />
        Solicitar verificación
      </Link>
    </div>
  );
}
