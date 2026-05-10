// ============================================
// Credora - Credential Hash Generator
// ============================================

/**
 * Generate a deterministic SHA-256 hash from credential data.
 * This hash is what gets stored on Solana.
 */
export async function generateCredentialHash(data: {
  issuerWallet: string;
  recipientWallet: string;
  title: string;
  credentialType: string;
  aiDescription: string;
  skills: string[];
  issuedAt: string;
  // legacy support
  description?: string;
}): Promise<string> {
  const payload = JSON.stringify({
    issuer: data.issuerWallet,
    recipient: data.recipientWallet,
    title: data.title,
    credential_type: data.credentialType,
    ai_description: data.aiDescription || data.description || "",
    skills: [...(data.skills || [])].sort(), // sort for determinism
    issued_at: data.issuedAt,
  });

  // Use Web Crypto API (works in browser and edge runtime)
  const encoder = new TextEncoder();
  const dataBuffer = encoder.encode(payload);
  const hashBuffer = await crypto.subtle.digest("SHA-256", dataBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");

  return hashHex;
}

/**
 * Verify that a credential's content matches its hash
 */
export async function verifyCredentialHash(
  data: {
    issuerWallet: string;
    recipientWallet: string;
    title: string;
    credentialType: string;
    aiDescription: string;
    skills: string[];
    issuedAt: string;
  },
  expectedHash: string
): Promise<boolean> {
  const computedHash = await generateCredentialHash(data);
  return computedHash === expectedHash;
}
