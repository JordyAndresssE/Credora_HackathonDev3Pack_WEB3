// ============================================
// Credora - Solana Configuration & Helpers
// ============================================

import type { WalletAdapterNetwork } from "@solana/wallet-adapter-base";
import { Connection, PublicKey, clusterApiUrl } from "@solana/web3.js";

/**
 * Solana network configuration
 */
export const SOLANA_NETWORK = (process.env.NEXT_PUBLIC_SOLANA_NETWORK ||
  "devnet") as WalletAdapterNetwork;

export const SOLANA_RPC_URL =
  process.env.NEXT_PUBLIC_SOLANA_RPC_URL || clusterApiUrl(SOLANA_NETWORK);

/**
 * Program ID for the credora_registry Anchor program
 * Will be replaced after deployment
 */
export const PROGRAM_ID = new PublicKey(
  process.env.NEXT_PUBLIC_PROGRAM_ID ||
    "6uJY72HDkJS8F6fU2oM9U6QSVt4e9Wkoivm75b3Auuxq"
);

/**
 * Get a Solana connection instance
 */
export function getConnection(): Connection {
  return new Connection(SOLANA_RPC_URL, "confirmed");
}

/**
 * Derive the PDA (Program Derived Address) for a credential account
 * Seeds: [b"credential", issuer, credential_hash]
 */
export async function deriveCredentialPDA(
  issuer: PublicKey,
  credentialHash: string
): Promise<[PublicKey, number]> {
  const hashSeed = /^[0-9a-fA-F]{64}$/.test(credentialHash)
    ? Buffer.from(credentialHash, "hex")
    : Buffer.from(credentialHash).subarray(0, 32);

  return PublicKey.findProgramAddressSync(
    [
      Buffer.from("credential"),
      issuer.toBuffer(),
      hashSeed,
    ],
    PROGRAM_ID
  );
}

/**
 * Get Solana Explorer URL for transactions or accounts
 */
export function getExplorerUrl(
  value: string,
  type: "tx" | "address" = "tx"
): string {
  const base = "https://explorer.solana.com";
  const path = type === "tx" ? "tx" : "address";
  return `${base}/${path}/${value}?cluster=${SOLANA_NETWORK}`;
}
