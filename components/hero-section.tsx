"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, CheckCircle2, CreditCard, Wallet } from "lucide-react";
import { useWallet } from "@solana/wallet-adapter-react";
import { ConnectWalletButton } from "@/components/connect-wallet-button";

export function HeroSection() {
  const { connected, publicKey } = useWallet();
  const walletAddress = publicKey?.toBase58();

  return (
    <section className="relative overflow-hidden px-4 pb-20 pt-16 sm:px-6 lg:px-8 lg:pb-28 lg:pt-24">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_10%,rgba(26,95,255,0.14),transparent_28%),radial-gradient(circle_at_85%_15%,rgba(15,23,42,0.11),transparent_34%),linear-gradient(180deg,#f5f7fb_0%,#eef2f6_100%)]" />

      <div className="relative mx-auto grid max-w-6xl gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
        <div>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-blue-100 bg-white/85 px-4 py-2 text-sm font-semibold text-blue-800 shadow-sm"
          >
            <div className="h-2 w-2 rounded-full bg-blue-600" />
            Credenciales verificables sobre Solana
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08 }}
            className="mt-6 text-4xl font-black leading-[1.05] tracking-tight text-slate-900 sm:text-6xl"
          >
            Emite y verifica credenciales.
            <span className="block text-blue-700">Gestiona evidencia académica y profesional en tu passport.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="mt-5 max-w-2xl text-lg leading-8 text-slate-600 sm:text-[1.15rem]"
          >
            Credora permite a instituciones, academias y equipos emitir certificados trazables. Cada titular los visualiza desde su wallet y los comparte con verificación pública.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.22 }}
            className="mt-8 flex flex-wrap gap-3"
          >
            <ConnectWalletButton
              size="lg"
              className="h-12 min-w-44 bg-slate-950 px-6 text-white transition-colors hover:bg-slate-800"
              label="Conectar wallet"
            />
            <Link
              href={connected && walletAddress ? `/passport/${walletAddress}` : "/passport"}
              className="inline-flex h-12 min-w-44 items-center justify-center gap-2 rounded-full border border-slate-300 bg-white px-6 text-sm font-bold text-slate-800 shadow-sm transition-colors hover:bg-slate-50"
            >
              <Wallet className="h-4 w-4" />
              {connected ? "Ver mi passport" : "Ir a passport"}
            </Link>
            <Link
              href="/issue"
              className="inline-flex h-12 min-w-44 items-center justify-center gap-2 rounded-full bg-blue-600 px-6 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition-colors hover:bg-blue-700"
            >
              Emitir certificado
              <ArrowRight className="h-4 w-4" />
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="mt-8 grid gap-3 sm:grid-cols-3"
          >
            {[
              "Acceso inmediato con wallet",
              "Emisión con identidad del emisor",
              "Consulta y verificación en segundos",
            ].map((item) => (
                 <div key={item} className="rounded-2xl border border-white/80 bg-white/85 px-4 py-4 text-sm font-semibold text-slate-700 shadow-sm backdrop-blur-sm transition-transform duration-200 hover:-translate-y-0.5">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  {item}
                </div>
              </div>
            ))}
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, x: 18 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.55, delay: 0.18 }}
          className="mx-auto w-full max-w-lg lg:mx-0"
        >
          <div className="relative overflow-hidden rounded-[2.5rem] border border-white/70 bg-gradient-to-br from-slate-950 via-slate-900 to-blue-800 p-7 text-white shadow-[0_30px_80px_rgba(15,23,42,0.22)] sm:p-8">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.16),transparent_28%)]" />
            <div className="relative">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-blue-100/75">Credora passport</p>
                  <h2 className="mt-3 text-2xl font-black sm:text-3xl">Lo que el receptor verá</h2>
                </div>
                <CreditCard className="h-7 w-7 text-white/85" />
              </div>

              <div className="mt-8 space-y-3">
                <div className="rounded-2xl border border-white/12 bg-white/10 px-4 py-3 backdrop-blur-sm">
                  <p className="text-[11px] uppercase tracking-[0.2em] text-white/65">Wallet</p>
                  <p className="mt-1 font-semibold">Identidad del titular</p>
                </div>
                <div className="rounded-2xl border border-white/12 bg-white/10 px-4 py-3 backdrop-blur-sm">
                  <p className="text-[11px] uppercase tracking-[0.2em] text-white/65">Certificados</p>
                  <p className="mt-1 font-semibold">Cursos, talleres, logros y verificaciones</p>
                </div>
                <div className="rounded-2xl border border-white/12 bg-white/10 px-4 py-3 backdrop-blur-sm">
                  <p className="text-[11px] uppercase tracking-[0.2em] text-white/65">Estado</p>
                  <p className="mt-1 font-semibold">Válido y compartible</p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
