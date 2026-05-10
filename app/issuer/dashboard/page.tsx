"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useWallet } from "@solana/wallet-adapter-react";
import {
  ArrowRight,
  BarChart3,
  Building,
  FileCheck,
  FileX2,
  Loader2,
  Plus,
  Search,
  Shield,
  ShieldCheck,
  ShieldX,
  User,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CredentialCard } from "@/components/credential-card";
import { ConnectWalletButton } from "@/components/connect-wallet-button";
import { ISSUER_TYPE_LABELS } from "@/lib/constants";
import type { Credential, VerifiedIssuer } from "@/types";

type WalletIntent = "institution" | "recipient" | "verify";

export default function IssuerDashboardPage() {
  const { connected, publicKey } = useWallet();
  const walletStr = publicKey?.toBase58() ?? "";

  const [issuerData, setIssuerData] = useState<VerifiedIssuer | null>(null);
  const [credentials, setCredentials] = useState<Credential[]>([]);
  const [receivedCredentials, setReceivedCredentials] = useState<Credential[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIntent, setSelectedIntent] = useState<WalletIntent | null>(null);

  const loadData = useCallback(async () => {
    if (!walletStr) return;

    try {
      const [issuerRes, credentialsRes, receivedRes] = await Promise.all([
        fetch(`/api/issuers?wallet=${walletStr}`).then((response) => response.json()),
        fetch(`/api/credentials?issuer=${walletStr}`).then((response) => response.json()),
        fetch(`/api/credentials?recipient=${walletStr}`).then((response) => response.json()),
      ]);

      setIssuerData(issuerRes.data || null);
      setCredentials(credentialsRes.data || []);
      setReceivedCredentials(receivedRes.data || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [walletStr]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadData();
  }, [loadData]);

  const handleRevoke = async (credentialId: string) => {
    if (!confirm("¿Seguro que quieres revocar este certificado?")) {
      return;
    }

    try {
      await fetch("/api/credentials", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: credentialId, status: "revoked", issuerWallet: walletStr }),
      });

      await loadData();
    } catch (error) {
      console.error(error);
    }
  };

  if (!connected) {
    return (
      <div className="px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto flex min-h-[70vh] max-w-5xl items-center">
          <div className="grid w-full gap-6 lg:grid-cols-[0.95fr_1.05fr]">
            <div className="rounded-[2.25rem] bg-gradient-to-br from-slate-950 to-blue-900 p-7 text-white shadow-2xl shadow-slate-900/15 sm:p-8">
              <p className="text-xs font-bold uppercase tracking-[0.24em] text-blue-200">Centro de wallet</p>
              <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Conecta tu wallet y te guiamos.</h1>
              <p className="mt-4 text-sm leading-7 text-slate-200/85 sm:text-base">
                Primero identificamos si esta wallet quiere emitir certificados como institución o si solo quiere ver los certificados recibidos.
              </p>
            </div>

            <div className="flex items-center">
              <div className="w-full rounded-[2.25rem] border border-white/80 bg-white/88 p-7 text-center shadow-[0_20px_60px_rgba(15,23,42,0.08)] backdrop-blur-xl sm:p-8">
                <h2 className="text-2xl font-black text-slate-900">Conectar wallet</h2>
                <p className="mt-3 text-sm leading-6 text-slate-600">
                  Compatible con Phantom, Solflare y Backpack.
                </p>
                <ConnectWalletButton
                  size="lg"
                  className="mt-8 h-12 w-full bg-slate-950 text-white hover:bg-slate-800"
                  label="Conectar wallet"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-700" />
      </div>
    );
  }

  const isVerified = issuerData?.status === "verified";
  const isPending = issuerData?.status === "pending";
  const activeCredentials = credentials.filter((credential) => credential.status === "valid");
  const revokedCredentials = credentials.filter((credential) => credential.status === "revoked");
  const visibleReceivedCredentials = receivedCredentials.filter((credential) => credential.status === "valid");
  const showIntentOnboarding = !issuerData && credentials.length === 0;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="mb-8 rounded-[2.25rem] border border-white/80 bg-white/86 p-6 shadow-[0_20px_60px_rgba(15,23,42,0.08)] backdrop-blur-xl sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-slate-900 text-white">
              <Building className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-blue-700">Centro de wallet</p>
              <h1 className="mt-1 text-2xl font-black text-slate-900">¿Qué quieres hacer con esta wallet?</h1>
              <p className="mt-1 text-sm font-mono text-slate-500">
                {walletStr.slice(0, 10)}...{walletStr.slice(-6)}
              </p>
            </div>
          </div>

          <Link href={`/passport/${walletStr}`} className="text-sm font-semibold text-blue-700 hover:text-blue-800">
            Ver passport de esta wallet
          </Link>
        </div>
      </div>

      <div className="mb-6 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => setSelectedIntent("institution")}
          className={`inline-flex h-11 items-center gap-2 rounded-full border px-5 text-sm font-semibold transition-colors ${
            selectedIntent === "institution"
              ? "border-slate-900 bg-slate-900 text-white"
              : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
          }`}
        >
          <Building className="h-4 w-4" />
          Soy institución o emisor
        </button>
        <button
          type="button"
          onClick={() => setSelectedIntent("recipient")}
          className={`inline-flex h-11 items-center gap-2 rounded-full border px-5 text-sm font-semibold transition-colors ${
            selectedIntent === "recipient"
              ? "border-blue-700 bg-blue-700 text-white"
              : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
          }`}
        >
          <User className="h-4 w-4" />
          Soy receptor
        </button>
        <button
          type="button"
          onClick={() => setSelectedIntent("verify")}
          className={`inline-flex h-11 items-center gap-2 rounded-full border px-5 text-sm font-semibold transition-colors ${
            selectedIntent === "verify"
              ? "border-emerald-700 bg-emerald-700 text-white"
              : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
          }`}
        >
          <Search className="h-4 w-4" />
          Solo quiero verificar
        </button>
      </div>

      {!selectedIntent ? (
        <Card>
          <CardContent className="py-12 text-center">
            <h2 className="text-xl font-bold text-slate-900">Elige primero el camino que corresponde a esta wallet</h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-slate-500">
              Así evitamos mostrar opciones de más. Puedes usar esta wallet como institución, como receptor de certificados o simplemente para verificar uno.
            </p>
          </CardContent>
        </Card>
      ) : selectedIntent === "institution" && showIntentOnboarding ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-950 text-white">
                <Building className="h-5 w-5" />
              </div>
              <CardTitle className="pt-2">Quiero emitir certificados</CardTitle>
              <CardDescription>
                Si esta wallet representa una universidad, academia, empresa o comunidad, empieza por aquí.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button asChild className="w-full" variant="default">
                <Link href="/issuer">
                  Soy institución o emisor
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild className="w-full" variant="outline">
                <Link href="/issue">
                  Emitir un certificado ahora
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
                <User className="h-5 w-5" />
              </div>
              <CardTitle className="pt-2">Quiero ver mis certificados</CardTitle>
              <CardDescription>
                Si esta wallet recibió certificados, aquí debes abrir su passport para encontrarlos.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button asChild className="w-full" variant="secondary">
                <Link href={`/passport/${walletStr}`}>
                  Soy receptor o titular
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <p className="text-sm text-slate-500">
                Si aún no ves nada, probablemente todavía no te emitieron un certificado a esta wallet exacta.
              </p>
            </CardContent>
          </Card>
        </div>
      ) : selectedIntent === "recipient" ? (
        <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
          <Card>
            <CardHeader>
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
                <User className="h-5 w-5" />
              </div>
              <CardTitle className="pt-2">Esta wallet quiere ver certificados recibidos</CardTitle>
              <CardDescription>
                Si alguien emitió un certificado a esta wallet, debería aparecer dentro de su passport.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-[1.5rem] border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-slate-500">Detectado en esta wallet</p>
                <p className="mt-2 text-3xl font-black text-slate-900">{visibleReceivedCredentials.length}</p>
                <p className="mt-1 text-sm text-slate-500">certificados visibles en el passport</p>
              </div>
              <Button asChild className="w-full" variant="secondary">
                <Link href={`/passport/${walletStr}`}>
                  Abrir mi passport
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <p className="text-sm text-slate-500">
                Si aquí figura `0`, probablemente todavía no emitieron a esta wallet exacta o el certificado no fue guardado correctamente.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Qué hacer si no ves nada</CardTitle>
              <CardDescription>Checklist rápido para entender el resultado.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-slate-600">
              <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3">1. Verifica que conectaste la wallet correcta.</div>
              <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3">2. Revisa que el emisor haya usado exactamente tu dirección wallet.</div>
              <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3">3. Si ya emitieron, abre el passport y confirma si el certificado aparece ahí.</div>
            </CardContent>
          </Card>
        </div>
      ) : selectedIntent === "verify" ? (
        <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
          <Card>
            <CardHeader>
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                <Search className="h-5 w-5" />
              </div>
              <CardTitle className="pt-2">Solo quiero verificar un certificado</CardTitle>
              <CardDescription>
                No hace falta entrar al flujo del emisor si solo deseas validar autenticidad.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild className="w-full" variant="default">
                <Link href="/verify">
                  Ir a verificar
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Cuándo usar esta opción</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-slate-600">
              <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3">1. Cuando te compartieron un enlace o un ID de certificado.</div>
              <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3">2. Cuando quieres comprobar si sigue válido o fue revocado.</div>
              <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3">3. Cuando eres recruiter, institución o tercero revisando un logro.</div>
            </CardContent>
          </Card>
        </div>
      ) : (
        <div className="space-y-6">
          {isVerified && issuerData && (
            <Card className="border-emerald-200 bg-emerald-50/80">
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-100">
                    <ShieldCheck className="h-6 w-6 text-emerald-700" />
                  </div>
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-bold text-slate-900">{issuerData.organization_name}</h2>
                      <Badge variant="success">Emisor verificado</Badge>
                    </div>
                    <p className="mt-1 text-sm text-slate-600">
                      {ISSUER_TYPE_LABELS[issuerData.issuer_type] || issuerData.issuer_type}
                      {issuerData.website && <> · <a href={issuerData.website} target="_blank" rel="noopener noreferrer" className="text-blue-700 hover:underline">{issuerData.website.replace(/^https?:\/\//, "")}</a></>}
                    </p>
                    <p className="mt-3 text-sm text-emerald-800">
                      Los certificados emitidos desde esta wallet aparecen con más confianza en las páginas de verificación.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {isPending && issuerData && (
            <Card className="border-amber-200 bg-amber-50/80">
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-100">
                    <Shield className="h-6 w-6 text-amber-700" />
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900">{issuerData.organization_name} · Revisión pendiente</p>
                    <p className="mt-2 text-sm text-slate-600">
                      La solicitud sigue en revisión. Mientras tanto, puedes seguir haciendo pruebas de emisión.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {!issuerData && credentials.length > 0 && (
            <Card className="border-slate-200 bg-slate-50/80">
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-slate-200">
                    <ShieldX className="h-6 w-6 text-slate-700" />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-slate-900">Esta wallet ya emitió, pero aún no está verificada</p>
                    <p className="mt-2 text-sm text-slate-600">
                      Puedes seguir usando Credora, pero si quieres dar más confianza al receptor conviene verificar la organización.
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <Button asChild size="sm">
                        <Link href="/issuer">
                          Solicitar verificación
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </Button>
                      <Button asChild size="sm" variant="outline">
                        <Link href="/issue">Emitir otro certificado</Link>
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          <div className="grid gap-4 sm:grid-cols-3">
            <Card className="bg-white/88 text-center">
              <CardContent className="p-6">
                <div className="mb-3 flex justify-center"><BarChart3 className="h-5 w-5 text-blue-700" /></div>
                <p className="text-3xl font-black text-slate-900">{credentials.length}</p>
                <p className="mt-1 text-xs font-bold uppercase tracking-[0.18em] text-slate-500">Emitidos</p>
              </CardContent>
            </Card>
            <Card className="bg-white/88 text-center">
              <CardContent className="p-6">
                <div className="mb-3 flex justify-center"><FileCheck className="h-5 w-5 text-emerald-600" /></div>
                <p className="text-3xl font-black text-slate-900">{activeCredentials.length}</p>
                <p className="mt-1 text-xs font-bold uppercase tracking-[0.18em] text-slate-500">Activos</p>
              </CardContent>
            </Card>
            <Card className="bg-white/88 text-center">
              <CardContent className="p-6">
                <div className="mb-3 flex justify-center"><FileX2 className="h-5 w-5 text-red-600" /></div>
                <p className="text-3xl font-black text-slate-900">{revokedCredentials.length}</p>
                <p className="mt-1 text-xs font-bold uppercase tracking-[0.18em] text-slate-500">Revocados</p>
              </CardContent>
            </Card>
          </div>

          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">Certificados emitidos</h2>
            <Button asChild>
              <Link href="/issue">
                <Plus className="h-4 w-4" />
                Emitir certificado
              </Link>
            </Button>
          </div>

          {credentials.length === 0 ? (
            <Card>
              <CardContent className="py-16 text-center">
                <Shield className="mx-auto mb-4 h-10 w-10 text-slate-400" />
                <h3 className="text-lg font-semibold text-slate-900">Todavía no emitiste certificados</h3>
                <p className="mt-2 text-sm text-slate-500">
                  Cuando emitas uno, lo verás aquí y también podrás abrir el passport del receptor para comprobarlo.
                </p>
                <Button asChild className="mt-6">
                  <Link href="/issue">
                    <Plus className="h-4 w-4" />
                    Emitir primer certificado
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {credentials.map((credential) => (
                <div key={credential.id} className="group relative">
                  <CredentialCard credential={credential} showVerifyLink={true} />
                  {credential.status === "valid" && (
                    <button
                      type="button"
                      onClick={() => handleRevoke(credential.id)}
                      className="absolute right-14 top-3 hidden rounded-lg bg-red-500/20 px-2.5 py-1 text-[11px] text-red-200 transition-all hover:bg-red-500/30 group-hover:inline-flex"
                    >
                      Revocar
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
