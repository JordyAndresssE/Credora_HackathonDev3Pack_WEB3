"use client";

import { motion } from "framer-motion";
import { Building2, Search, Wallet } from "lucide-react";

const STEPS = [
  {
    icon: Wallet,
    title: "1. Conecta tu wallet",
    description: "Accede con Phantom, Solflare o Backpack para iniciar sesión con identidad verificable.",
  },
  {
    icon: Building2,
    title: "2. Define el emisor y genera la credencial",
    description: "Selecciona el tipo de emisor y registra al receptor para emitir con contexto y trazabilidad.",
  },
  {
    icon: Search,
    title: "3. El titular visualiza y comparte",
    description: "La credencial aparece en su passport y puede compartirse con validación transparente.",
  },
];

export function HowItWorks() {
  return (
    <section className="px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="mx-auto max-w-6xl rounded-[2.5rem] border border-white/80 bg-white/90 p-6 shadow-[0_20px_60px_rgba(15,23,42,0.08)] sm:p-8 lg:p-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45 }}
          className="mb-10 text-center"
        >
          <p className="text-sm font-bold uppercase tracking-[0.22em] text-blue-700">Proceso</p>
          <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
            Flujo de emisión y validación en tres pasos.
          </h2>
        </motion.div>

        <div className="grid gap-5 lg:grid-cols-3">
          {STEPS.map((step, index) => {
            const Icon = step.icon;

            return (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.08 }}
                className="group rounded-[2rem] border border-slate-100 bg-slate-50/95 p-6 transition-all duration-200 hover:-translate-y-1 hover:bg-white"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-950 text-white transition-transform duration-200 group-hover:scale-105">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-5 text-xl font-bold text-slate-900">{step.title}</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">{step.description}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
