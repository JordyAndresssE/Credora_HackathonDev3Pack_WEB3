// ============================================
// Credora - Utility Functions
// ============================================

import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Merge Tailwind CSS classes with clsx
 * Used by shadcn/ui components
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Shorten a Solana wallet address for display
 * e.g. "8x92Kj...4fRm"
 */
export function shortenAddress(address: string, chars = 4): string {
  if (!address) return "";
  return `${address.slice(0, chars)}...${address.slice(-chars)}`;
}

/**
 * Format a date string to a readable format
 */
export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

/**
 * Format a Unix timestamp to a readable date
 */
export function formatTimestamp(timestamp: number): string {
  const date = new Date(timestamp * 1000);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

/**
 * Get Solana Explorer URL for a transaction or account
 */
export function getExplorerUrl(
  signatureOrAddress: string,
  type: "tx" | "address" = "tx",
  cluster: "devnet" | "mainnet-beta" = "devnet"
): string {
  const base = "https://explorer.solana.com";
  const path = type === "tx" ? "tx" : "address";
  return `${base}/${path}/${signatureOrAddress}?cluster=${cluster}`;
}

/**
 * Capitalize first letter of each word
 */
export function titleCase(str: string): string {
  return str
    .toLowerCase()
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

/**
 * Generate a random gradient for skill badges
 */
export function getSkillGradient(index: number): string {
  const gradients = [
    "from-purple-500 to-indigo-500",
    "from-cyan-500 to-blue-500",
    "from-amber-500 to-orange-500",
    "from-emerald-500 to-teal-500",
    "from-pink-500 to-rose-500",
    "from-violet-500 to-purple-500",
    "from-sky-500 to-cyan-500",
    "from-lime-500 to-green-500",
  ];
  return gradients[index % gradients.length];
}

/**
 * Validate Solana wallet address format
 */
export function isValidSolanaAddress(address: string): boolean {
  try {
    // Basic validation: base58 encoded, 32-44 chars
    return /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(address);
  } catch {
    return false;
  }
}

