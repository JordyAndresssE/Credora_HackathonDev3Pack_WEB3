"use client";
// ============================================================
// Credora — Issuer Application Page (/issuer)
// ============================================================

import { useState } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { Building, CheckCircle, Loader2, AlertCircle, Shield, ArrowRight } from "lucide-react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ConnectWalletButton } from "@/components/connect-wallet-button";
import { ISSUER_TYPES } from "@/lib/constants";
import type { IssuerType } from "@/types";

export default function IssuerPage() {
  const { connected, publicKey } = useWallet();
  const walletStr = publicKey?.toBase58() ?? "";

  const [organizationName, setOrganizationName] = useState("");
  const [website, setWebsite] = useState("");
  const [institutionalEmail, setInstitutionalEmail] = useState("");
  const [country, setCountry] = useState("");
  const [issuerType, setIssuerType] = useState<IssuerType>("university");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (!organizationName.trim()) e.organizationName = "Completa el nombre de la organización";
    if (!institutionalEmail.trim()) e.institutionalEmail = "Completa el correo institucional";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(institutionalEmail))
      e.institutionalEmail = "Correo inválido";
    if (!walletStr) e.wallet = "Conecta primero tu wallet";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/issuers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ organizationName, website, institutionalEmail, country, issuerType, issuerWallet: walletStr }),
      });
      const data = await res.json();
        if (!data.success) {
          if (res.status === 409) {
          setError(`Ya existe una solicitud con estado: ${data.existingStatus}. Revisa el panel del emisor para ver su estado.`);
        } else {
          throw new Error(data.error);
        }
        return;
      }
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo enviar la solicitud");
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="animate-pulse-glow mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full border-2 border-emerald-300 bg-emerald-50">
          <CheckCircle className="h-12 w-12 text-emerald-600" />
        </div>
        <h1 className="mb-3 text-2xl font-bold text-slate-900">Solicitud enviada</h1>
        <p className="mb-2 text-slate-500">
          La solicitud de <strong className="text-slate-900">{organizationName}</strong> está en revisión.
        </p>
        <div className="mb-8 mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-left text-sm text-amber-700">
          <p className="font-medium mb-1">📋 ¿Qué sigue?</p>
          <p>Los certificados emitidos desde esta wallet se marcarán como <strong>verificados</strong> cuando el equipo de Credora apruebe la solicitud. Mientras tanto, aún puedes hacer pruebas.</p>
        </div>
        <div className="flex flex-col gap-3">
          <Link href="/issuer/dashboard">
            <Button className="w-full" variant="default">
              <Shield className="h-4 w-4 mr-2" />Ir al panel del emisor
            </Button>
          </Link>
          <Link href="/issue">
            <Button className="w-full" variant="outline">
              Emitir un certificado ahora
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-slate-900">
            <Building className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Solicitar verificación como emisor</h1>
            <p className="text-sm text-slate-500">Universidades, academias, hackathons, empresas y comunidades</p>
          </div>
        </div>
      </div>

      {/* Trust levels explanation */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
          <p className="mb-1 font-semibold text-emerald-700">✅ Emisor verificado</p>
          <p className="text-xs text-slate-600">Los certificados se muestran con más confianza y el passport del receptor mostrará la organización.</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-slate-100 p-4">
          <p className="mb-1 font-semibold text-slate-700">🔓 Emisor sin verificación</p>
          <p className="text-xs text-slate-600">También puedes emitir, pero aparecerás sin verificación. Sirve para pruebas o uso inicial.</p>
        </div>
      </div>

      {!connected ? (
        <Card>
          <CardContent className="py-10 text-center">
            <p className="mb-6 text-slate-500">Conecta la wallet institucional para solicitar verificación.</p>
            <ConnectWalletButton
              size="lg"
              className="mx-auto h-12 bg-slate-950 text-white hover:bg-slate-800"
              label="Conectar wallet"
            />
          </CardContent>
        </Card>
      ) : (
        <form onSubmit={handleSubmit}>
          <Card>
            <CardHeader>
              <CardTitle>Datos de la organización</CardTitle>
              <CardDescription>Esta información aparecerá en las páginas de verificación</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              {/* Wallet display */}
              <div className="rounded-xl border border-blue-100 bg-blue-50 p-3">
                <p className="text-[10px] text-slate-500 uppercase tracking-widest mb-1">Wallet institucional conectada</p>
                <code className="text-sm text-blue-700 font-mono">{walletStr}</code>
              </div>

              <div className="space-y-2">
                <Label htmlFor="orgName">Nombre de la organización *</Label>
                <Input id="orgName" placeholder="Ej: Universidad del Pacífico, Platzi, ETHGlobal" value={organizationName} onChange={(e) => { setOrganizationName(e.target.value); if (errors.organizationName) setErrors((p) => ({ ...p, organizationName: "" })); }} className={errors.organizationName ? "border-red-500" : ""} />
                {errors.organizationName && <p className="text-xs text-red-400">{errors.organizationName}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="orgType">Tipo de organización *</Label>
                <select id="orgType" value={issuerType} onChange={(e) => setIssuerType(e.target.value as IssuerType)} className="flex h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm text-slate-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500">
                  {ISSUER_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="website">Sitio web oficial</Label>
                <Input id="website" placeholder="https://tuorganizacion.com" value={website} onChange={(e) => setWebsite(e.target.value)} />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Correo institucional *</Label>
                <Input id="email" type="email" placeholder="credenciales@tuorganizacion.com" value={institutionalEmail} onChange={(e) => { setInstitutionalEmail(e.target.value); if (errors.institutionalEmail) setErrors((p) => ({ ...p, institutionalEmail: "" })); }} className={errors.institutionalEmail ? "border-red-500" : ""} />
                {errors.institutionalEmail && <p className="text-xs text-red-400">{errors.institutionalEmail}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="country">País</Label>
                <Input id="country" placeholder="Ej: Perú, Colombia, España" value={country} onChange={(e) => setCountry(e.target.value)} />
              </div>

              {error && (
                <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />{error}
                </div>
              )}

                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? (
                  <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Enviando...</>
                ) : (
                  <>Enviar para verificación<ArrowRight className="ml-2 h-4 w-4" /></>
                )}
              </Button>

              <p className="text-[11px] text-slate-500 text-center">
                Tras enviar la solicitud, el equipo de Credora la revisará. La respuesta llegará al correo institucional indicado.
              </p>
            </CardContent>
          </Card>
        </form>
      )}
    </div>
  );
}
