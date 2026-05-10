"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useWallet } from "@solana/wallet-adapter-react";
import { Fingerprint, Search, Wallet } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function PassportSearchPage() {
  const router = useRouter();
  const { connected, publicKey } = useWallet();
  const [wallet, setWallet] = useState("");

  const handleSearch = () => {
    if (wallet.trim()) {
      router.push(`/passport/${wallet.trim()}`);
    }
  };

  const myWallet = publicKey?.toBase58();

  return (
    <div className="px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto flex min-h-[70vh] max-w-5xl items-center">
        <div className="grid w-full gap-6 lg:grid-cols-[0.92fr_1.08fr]">
          <div className="rounded-[2.25rem] border border-white/80 bg-white/86 p-7 shadow-[0_20px_60px_rgba(15,23,42,0.08)] backdrop-blur-xl sm:p-8">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-950 text-white">
              <Fingerprint className="h-7 w-7" />
            </div>
            <p className="mt-6 text-xs font-bold uppercase tracking-[0.24em] text-blue-700">Mi passport</p>
            <h1 className="mt-3 text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
              Aquí se ven los certificados de una wallet.
            </h1>
            <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base">
              Si a tu wallet le emitieron un certificado, debería aparecer dentro de su passport en Credora.
            </p>

            {connected && myWallet && (
              <Button
                variant="secondary"
                className="mt-6"
                onClick={() => router.push(`/passport/${myWallet}`)}
              >
                <Wallet className="h-4 w-4" />
                Ver mis certificados
              </Button>
            )}
          </div>

          <Card className="self-center">
            <CardHeader className="text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
                <Search className="h-7 w-7" />
              </div>
              <CardTitle className="text-2xl">Buscar passport</CardTitle>
              <CardDescription>
                Ingresa una wallet para abrir su passport.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row">
                <Input
                  placeholder="Wallet de Solana"
                  value={wallet}
                  onChange={(e) => setWallet(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                  className="flex-1 font-mono text-xs sm:text-sm"
                />
                <Button onClick={handleSearch} variant="accent" className="sm:px-6">
                  <Search className="mr-1 h-4 w-4" />
                  Ver
                </Button>
              </div>
              <p className="text-center text-xs text-slate-500">
                Útil para revisar certificados, logros y verificaciones de una misma identidad.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
