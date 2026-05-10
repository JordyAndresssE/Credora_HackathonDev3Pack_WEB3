// ============================================
// Credora - Footer Component
// ============================================

import Link from "next/link";
import Image from "next/image";
import { Check, ExternalLink } from "lucide-react";
import { Separator } from "@/components/ui/separator";

export function Footer() {
  return (
    <footer className="relative z-10 border-t border-white/80 bg-white/80 pb-24 backdrop-blur-xl md:pb-0">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="relative flex h-10 w-10 items-center justify-center rounded-xl overflow-hidden shadow-md shadow-blue-600/20">
                <Image src="/logo.png" alt="Credora Logo" width={40} height={40} className="object-cover" />
              </div>
              <span className="text-xl font-black text-slate-900">Credora</span>
            </div>
            <p className="text-sm text-slate-600 max-w-sm leading-relaxed">
              Wallet-first platform para emitir, verificar y compartir credenciales verificables en Solana con una experiencia mas clara y premium.
            </p>
          </div>

          {/* Links */}
          <div>
            <h4 className="mb-4 text-sm font-bold uppercase tracking-wider text-slate-900">Plataforma</h4>
            <ul className="space-y-3">
              {[
                { label: "Emitir certificado", href: "/issue" },
                { label: "Verificar", href: "/verify" },
                { label: "Passport", href: "/passport" },
                { label: "Emisor", href: "/issuer" },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Solana */}
          <div>
            <h4 className="mb-4 text-sm font-bold uppercase tracking-wider text-slate-900">Blockchain</h4>
            <ul className="space-y-3">
              <li>
                <a
                  href="https://explorer.solana.com/?cluster=devnet"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors inline-flex items-center gap-1"
                >
                  Solana Explorer <ExternalLink className="h-3 w-3" />
                </a>
              </li>
              <li>
                <a
                  href="https://solana.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors inline-flex items-center gap-1"
                >
                  Solana.com <ExternalLink className="h-3 w-3" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <Separator className="my-8 bg-slate-200" />

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm font-medium text-slate-500">
            © {new Date().getFullYear()} Credora. Hecho sobre Solana Devnet.
          </p>
          <p className="text-xs font-medium uppercase tracking-[0.22em] text-slate-400">
            Conecta tu wallet. Emite. Comparte.
          </p>
        </div>
      </div>
    </footer>
  );
}
