"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, CheckCircle2, ShieldCheck } from "lucide-react";

const DEMO = {
  title: "Certificación en Desarrollo Solana",
  issuer: "Academia Credora",
  recipient: "Wallet del alumno",
  skills: ["Solana", "Frontend", "Verificación"],
};

export function CredentialPreviewCard() {
  return (
    <section className="px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="mx-auto max-w-6xl">
        <div className="grid items-center gap-10 lg:grid-cols-[0.95fr_1.05fr]">
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45 }}
          >
            <p className="text-sm font-bold uppercase tracking-[0.22em] text-blue-700">Qué verá el titular</p>
            <h2 className="mt-3 text-4xl font-black tracking-tight text-slate-900 sm:text-5xl">
              Un passport claro para decisiones rápidas.
            </h2>
            <p className="mt-5 max-w-xl text-lg leading-8 text-slate-600">
              La información crítica aparece primero: identidad del titular, emisor, estado y habilidades certificadas.
            </p>

            <div className="mt-8 space-y-3 text-sm font-semibold text-slate-700">
              {[
                "Identificación por wallet del titular",
                "Visualización inmediata de emisor y estado",
                "Compartición por enlace con verificación",
              ].map((item) => (
                <div key={item} className="flex min-h-11 items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm transition-colors hover:bg-slate-50">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  <span>{item}</span>
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/passport"
                className="inline-flex h-12 min-w-44 items-center justify-center gap-2 rounded-full bg-slate-950 px-6 text-sm font-bold text-white transition-colors hover:bg-slate-800"
              >
                Ver passport
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/verify"
                className="inline-flex h-12 min-w-44 items-center justify-center gap-2 rounded-full border border-slate-300 bg-white px-6 text-sm font-bold text-slate-700 transition-colors hover:bg-slate-50"
              >
                Verificar certificado
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45 }}
            className="flex justify-center"
          >
            <div className="relative w-full max-w-xl overflow-hidden rounded-[2.6rem] border border-white/10 bg-gradient-to-br from-slate-950 via-slate-900 to-blue-800 p-7 text-white shadow-[0_30px_80px_rgba(15,23,42,0.35)] sm:p-8">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.16),transparent_28%)]" />
              <div className="relative">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-blue-100/75">Passport del titular</p>
                    <h3 className="mt-3 text-2xl font-black sm:text-3xl">{DEMO.title}</h3>
                    <div className="mt-3 flex items-center gap-2 text-sm text-white/80">
                      <span>{DEMO.issuer}</span>
                      <span className="h-1 w-1 rounded-full bg-white/50" />
                      <span>{DEMO.recipient}</span>
                    </div>
                  </div>
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/15 bg-white/10 backdrop-blur-sm">
                    <ShieldCheck className="h-7 w-7 text-white" />
                  </div>
                </div>

                <div className="mt-8 flex flex-wrap gap-2">
                  {DEMO.skills.map((skill) => (
                    <span key={skill} className="rounded-full border border-white/12 bg-white/10 px-4 py-2 text-xs font-semibold text-white/92 backdrop-blur-sm">
                      {skill}
                    </span>
                  ))}
                </div>

                <div className="mt-8 rounded-[1.6rem] border border-white/12 bg-white/10 px-4 py-4 backdrop-blur-sm">
                  <p className="text-xs font-bold uppercase tracking-[0.24em] text-blue-100">Estado</p>
                  <p className="mt-2 text-sm font-semibold text-white/90">Valido y visible dentro del passport asociado a la wallet.</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
