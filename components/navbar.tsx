// ============================================
// Credora - Navbar Component
// ============================================
"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useWallet } from "@solana/wallet-adapter-react";
import { Check, Menu, X, LayoutDashboard } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { WalletMenu } from "@/components/wallet-menu";
import { ThemeToggle } from "@/components/theme-toggle";

const NAV_LINKS = [
  { label: "Emitir", href: "/issue" },
  { label: "Verificar", href: "/verify" },
  { label: "Passport", href: "/passport" },
  { label: "Emisor", href: "/issuer" },
];

export function Navbar() {
  const pathname = usePathname();
  const { connected } = useWallet();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/80 backdrop-blur-xl transition-all">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link href="/" className="group flex items-center gap-2.5">
            <div className="relative flex h-10 w-10 items-center justify-center rounded-xl overflow-hidden shadow-md shadow-blue-600/20 transition-shadow duration-300 group-hover:shadow-blue-600/40">
              <Image src="/logo.png" alt="Credora Logo" width={40} height={40} className="object-cover" />
            </div>
            <span className="text-xl font-black text-slate-900 tracking-tight">
              Cred<span className="text-blue-700">ora</span>
            </span>
            <Badge variant="secondary" className="hidden sm:inline-flex text-[10px] px-2 py-0.5 bg-slate-100 text-slate-600">
              Devnet
            </Badge>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "inline-flex min-h-11 items-center px-4 py-2 rounded-full text-sm font-semibold transition-all duration-200",
                  pathname === link.href || pathname.startsWith(link.href + "/")
                    ? "bg-slate-100 text-slate-900"
                    : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                )}
              >
                {link.label}
              </Link>
            ))}
            {connected && (
              <Link
                href="/issuer/dashboard"
                className={cn(
                  "inline-flex min-h-11 items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold transition-all duration-200",
                  pathname === "/issuer/dashboard"
                    ? "bg-blue-50 text-blue-700"
                    : "text-slate-500 hover:text-blue-600 hover:bg-blue-50/50"
                )}
              >
                <LayoutDashboard className="h-4 w-4" />
                Panel
              </Link>
            )}
          </div>

          {/* Wallet + Mobile Menu */}
          <div className="flex items-center gap-3">
            {connected && (
              <div className="hidden sm:flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1">
                <div className="h-2 w-2 rounded-full bg-emerald-500" />
                <span className="text-xs text-emerald-700 font-semibold">Wallet conectada</span>
              </div>
            )}
            <ThemeToggle />
            <WalletMenu />
            <button
              className="md:hidden inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl p-2 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Navigation */}
        {mobileOpen && (
          <div className="md:hidden border-t border-slate-200 py-3 space-y-1 pb-4">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "block px-4 py-3 rounded-xl text-base font-semibold transition-colors",
                  pathname === link.href || pathname.startsWith(link.href + "/")
                    ? "bg-slate-100 text-slate-900"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                )}
              >
                {link.label}
              </Link>
            ))}
            {connected && (
              <Link
                href="/issuer/dashboard"
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center gap-2 px-4 py-3 rounded-xl text-base font-semibold transition-colors",
                  pathname === "/issuer/dashboard"
                    ? "bg-blue-50 text-blue-700"
                    : "text-slate-600 hover:text-blue-700 hover:bg-blue-50/50"
                )}
              >
                <LayoutDashboard className="h-5 w-5" />
                Panel del emisor
              </Link>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
