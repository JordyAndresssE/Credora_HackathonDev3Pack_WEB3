// ============================================
// Credora - Root Layout
// ============================================

import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import SolanaWalletProvider from "@/providers/solana-wallet-provider";
import { ThemeProvider } from "@/components/theme-provider";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";

export const metadata: Metadata = {
  title: "Credora — Certificados con wallet",
  description:
    "Emite, verifica y comparte certificados vinculados a una wallet en Solana.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body className="min-h-screen bg-[#F8F9FA] text-slate-900 antialiased selection:bg-blue-100 selection:text-blue-900 dark:bg-slate-950 dark:text-slate-50">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <SolanaWalletProvider>
          <div className="relative flex min-h-screen flex-col font-sans">
            <Navbar />
            <main className="relative z-10 flex-1 pb-24 md:pb-0">{children}</main>
            <Footer />
            
            {/* Mobile Bottom Navigation (Visible on mobile) */}
            <div className="fixed bottom-0 left-0 right-0 z-50 flex items-center justify-around border-t border-slate-200 bg-white/90 pb-safe pt-2 backdrop-blur-lg md:hidden">
              <Link href="/" className="flex flex-col items-center gap-1 p-2 text-slate-400 hover:text-slate-900">
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path></svg>
                <span className="text-[10px] font-bold uppercase tracking-wider">Inicio</span>
              </Link>
              <Link href="/passport" className="flex flex-col items-center gap-1 p-2 text-slate-400 hover:text-slate-900">
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
                <span className="text-[10px] font-bold uppercase tracking-wider">Mi perfil</span>
              </Link>
              <div className="relative -mt-6">
                <Link href="/issue" className="flex h-14 w-14 items-center justify-center rounded-full bg-[#1A1D2D] shadow-xl transition-transform hover:scale-105 active:scale-95">
                  <svg className="h-6 w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path></svg>
                </Link>
              </div>
              <Link href="/verify" className="flex flex-col items-center gap-1 p-2 text-slate-400 hover:text-slate-900">
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path></svg>
                <span className="text-[10px] font-bold uppercase tracking-wider">Verificar</span>
              </Link>
            </div>
          </div>
          </SolanaWalletProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
