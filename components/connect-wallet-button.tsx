"use client";

import { useState } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { useWalletModal } from "@solana/wallet-adapter-react-ui";
import { Loader2, Wallet } from "lucide-react";
import { Button, type ButtonProps } from "@/components/ui/button";
import { shortenAddress } from "@/lib/utils";

interface ConnectWalletButtonProps extends Omit<ButtonProps, "onClick"> {
  label?: string;
}

export function ConnectWalletButton({
  label = "Conectar wallet",
  className,
  ...props
}: ConnectWalletButtonProps) {
  const { connected, connecting, publicKey } = useWallet();
  const { setVisible } = useWalletModal();
  const [isOpeningModal, setIsOpeningModal] = useState(false);

  const handleConnect = () => {
    if (connected) {
      return;
    }

    try {
      setIsOpeningModal(true);
      setVisible(true);
    } catch (error) {
      console.error("Wallet connect failed", error);
    } finally {
      setIsOpeningModal(false);
    }
  };

  const isBusy = connecting || isOpeningModal;

  return (
    <Button
      type="button"
      className={className}
      onClick={handleConnect}
      disabled={connected || isBusy}
      {...props}
    >
      {isBusy ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" />
          Conectando...
        </>
      ) : connected && publicKey ? (
        <>
          <Wallet className="h-4 w-4" />
          {shortenAddress(publicKey.toBase58(), 4)}
        </>
      ) : (
        <>
          <Wallet className="h-4 w-4" />
          {label}
        </>
      )}
    </Button>
  );
}
