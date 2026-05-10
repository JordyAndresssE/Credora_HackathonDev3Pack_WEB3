import { PublicKey } from "@solana/web3.js";
import { CREDENTIAL_TYPES, ISSUER_TYPES } from "@/lib/constants";
import type { CredentialType, IssuerType, IssuerVerificationStatus } from "@/types";

const CREDENTIAL_TYPE_VALUES = new Set(CREDENTIAL_TYPES.map((item) => item.value));
const ISSUER_TYPE_VALUES = new Set(ISSUER_TYPES.map((item) => item.value));
const ISSUER_VERIFICATION_STATUS_VALUES = new Set(["verified", "unverified", "pending"]);

export function isValidSolanaWallet(value: string): boolean {
  try {
    new PublicKey(value);
    return true;
  } catch {
    return false;
  }
}

export function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== "string") {
    return "";
  }

  return value.trim().replace(/\s+/g, " ").slice(0, maxLen);
}

export function sanitizeStringArray(value: unknown, maxItems: number, maxItemLen: number): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  const unique = new Set<string>();
  for (const entry of value) {
    const cleaned = sanitizeText(entry, maxItemLen);
    if (cleaned) {
      unique.add(cleaned);
    }
    if (unique.size >= maxItems) {
      break;
    }
  }

  return Array.from(unique);
}

export function parseCredentialType(value: unknown): CredentialType {
  const cleaned = sanitizeText(value, 32) as CredentialType;
  return CREDENTIAL_TYPE_VALUES.has(cleaned) ? cleaned : "other";
}

export function parseIssuerType(value: unknown): IssuerType {
  const cleaned = sanitizeText(value, 32) as IssuerType;
  return ISSUER_TYPE_VALUES.has(cleaned) ? cleaned : "other";
}

export function parseIssuerVerificationStatus(value: unknown): IssuerVerificationStatus {
  const cleaned = sanitizeText(value, 32) as IssuerVerificationStatus;
  return ISSUER_VERIFICATION_STATUS_VALUES.has(cleaned) ? cleaned : "unverified";
}

export function parseOptionalUrl(value: unknown): string | null {
  const cleaned = sanitizeText(value, 500);
  if (!cleaned) {
    return null;
  }

  try {
    const parsed = new URL(cleaned);
    if (!["http:", "https:"].includes(parsed.protocol)) {
      return null;
    }

    return parsed.toString();
  } catch {
    return null;
  }
}

export function parseIssuedAt(value: unknown): string {
  if (typeof value === "string") {
    const date = new Date(value);
    if (!Number.isNaN(date.getTime())) {
      return date.toISOString();
    }
  }

  return new Date().toISOString();
}

export function isValidSha256Hex(value: string): boolean {
  return /^[a-f0-9]{64}$/i.test(value);
}
