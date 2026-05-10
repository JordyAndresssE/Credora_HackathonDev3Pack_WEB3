"use client";

import { motion } from "framer-motion";
import { Fingerprint, Shield, UserRoundCheck } from "lucide-react";

const FEATURES = [
  {
    icon: Fingerprint,
    title: "Identidad wallet-first",
    description: "El acceso se asocia a la wallet del titular, sin fricción de registro y con control directo de identidad.",
    tone: "bg-blue-50 text-blue-700",
  },
  {
    icon: UserRoundCheck,
    title: "Entrega directa al titular",
    description: "Cada credencial emitida queda visible en el passport de la wallet receptora dentro de Credora.",
    tone: "bg-emerald-50 text-emerald-700",
  },
  {
    icon: Shield,
    title: "Verificación confiable",
    description: "Incluye estado, emisor, fecha y prueba on-chain para validar autenticidad sin intermediarios.",
    tone: "bg-slate-100 text-slate-700",
  },
];

export function FeatureCards() {
  return (
    <section className="px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45 }}
          className="mb-10 text-center"
        >
          <p className="text-sm font-bold uppercase tracking-[0.22em] text-blue-700">Propuesta de valor</p>
          <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
            Diseñado para claridad y confianza.
          </h2>
        </motion.div>

        <div className="grid gap-5 md:grid-cols-3">
          {FEATURES.map((feature, index) => {
            const Icon = feature.icon;

            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.08 }}
                className="group rounded-[2rem] border border-white/80 bg-white/90 p-7 shadow-[0_20px_60px_rgba(15,23,42,0.08)] transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_24px_70px_rgba(15,23,42,0.13)]"
              >
                <div className={`mb-5 flex h-14 w-14 items-center justify-center rounded-2xl ${feature.tone} transition-transform duration-200 group-hover:scale-105`}>
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-bold text-slate-900">{feature.title}</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">{feature.description}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
