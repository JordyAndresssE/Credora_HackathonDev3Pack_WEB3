"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, ShieldCheck } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function VerifyPage() {
  const router = useRouter();
  const [credentialId, setCredentialId] = useState("");

  const handleVerify = () => {
    if (credentialId.trim()) {
      router.push(`/verify/${credentialId.trim()}`);
    }
  };

  return (
    <div className="px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto flex min-h-[70vh] max-w-5xl items-center">
        <div className="grid w-full gap-6 lg:grid-cols-[0.92fr_1.08fr]">
          <div className="rounded-[2.25rem] bg-gradient-to-br from-slate-950 to-blue-900 p-7 text-white shadow-2xl shadow-slate-900/15 sm:p-8">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10">
              <ShieldCheck className="h-7 w-7" />
            </div>
            <p className="mt-6 text-xs font-bold uppercase tracking-[0.24em] text-blue-200">Verificación pública</p>
            <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Verifica una credencial en segundos.</h1>
            <p className="mt-4 text-sm leading-7 text-slate-200/85 sm:text-base">
              No se necesita wallet para validar. Solo pegas el ID o entras al enlace compartido y ves el estado, el emisor y la prueba en Solana.
            </p>
          </div>

          <Card className="self-center">
            <CardHeader className="text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
                <Search className="h-7 w-7" />
              </div>
              <CardTitle className="text-2xl">Buscar credencial</CardTitle>
              <CardDescription>
                Ingresa un `ID del certificado` o hash para validar autenticidad.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row">
                <Input
                  placeholder="ID del certificado o hash"
                  value={credentialId}
                  onChange={(e) => setCredentialId(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleVerify()}
                  className="flex-1"
                />
                <Button onClick={handleVerify} variant="secondary" className="sm:px-6">
                  <Search className="mr-1 h-4 w-4" />
                  Verificar
                </Button>
              </div>
              <p className="text-center text-xs text-slate-500">
                También puedes abrir directamente el enlace compartido por el emisor o por el titular.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
