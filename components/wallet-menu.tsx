"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { ChevronDown, LogOut, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConnectWalletButton } from "@/components/connect-wallet-button";
import { shortenAddress } from "@/lib/utils";

export function WalletMenu() {
  const { connected, publicKey, disconnect, disconnecting } = useWallet();
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) {
      return;
    }

    const handleClickOutside = (event: MouseEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  if (!connected || !publicKey) {
    return (
      <ConnectWalletButton
        size="default"
        className="h-10 bg-slate-950 px-6 text-white hover:bg-slate-800"
        label="Conectar wallet"
      />
    );
  }

  const walletAddress = publicKey.toBase58();

  return (
    <div ref={wrapperRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        className="flex h-10 items-center gap-2 rounded-full border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-50"
      >
        <Wallet className="h-4 w-4 text-blue-700" />
        {shortenAddress(walletAddress, 4)}
        <ChevronDown className={`h-4 w-4 text-slate-500 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-3 w-72 rounded-[1.5rem] border border-slate-200 bg-white p-4 shadow-2xl shadow-slate-900/10">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-slate-400">Wallet conectada</p>
          <p className="mt-2 break-all font-mono text-sm text-slate-700">{walletAddress}</p>

          <div className="mt-4 grid gap-2">
            <Link
              href={`/passport/${walletAddress}`}
              onClick={() => setOpen(false)}
              className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-100"
            >
              Ver mi passport
            </Link>
            <Link
              href="/issue"
              onClick={() => setOpen(false)}
              className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-100"
            >
              Emitir certificado
            </Link>
          </div>

          <Button
            type="button"
            variant="outline"
            className="mt-3 w-full"
            disabled={disconnecting}
            onClick={() => {
              setOpen(false);
              void disconnect();
            }}
          >
            <LogOut className="h-4 w-4" />
            {disconnecting ? "Desconectando..." : "Desconectar wallet"}
          </Button>
        </div>
      )}
    </div>
  );
}
