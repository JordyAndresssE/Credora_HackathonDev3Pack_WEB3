// ============================================
// Credora - Anchor Program Client
// ============================================

import { AnchorProvider, Program, Idl } from "@coral-xyz/anchor";
import { Connection, PublicKey } from "@solana/web3.js";
import { PROGRAM_ID, SOLANA_RPC_URL } from "./solana";

/**
 * Credora Registry IDL
 * This will be replaced with the actual generated IDL after deploying
 * the Anchor program to Solana Devnet.
 */
export const CREDORA_IDL: Idl = {
  address: PROGRAM_ID.toBase58(),
  metadata: {
    name: "credora_registry",
    version: "0.1.0",
    spec: "0.1.0",
  },
  instructions: [
    {
      name: "issueCredential",
      discriminator: [255, 193, 171, 224, 68, 171, 194, 87],
      accounts: [
        { name: "credential", writable: true, signer: false },
        { name: "issuer", writable: true, signer: true },
        { name: "systemProgram", address: "11111111111111111111111111111111" },
      ],
      args: [
        { name: "recipientKey", type: "pubkey" },
        { name: "credentialHash", type: "string" },
        { name: "title", type: "string" },
      ],
    },
    {
      name: "revokeCredential",
      discriminator: [38, 123, 95, 95, 223, 158, 169, 87],
      accounts: [
        { name: "credential", writable: true, signer: false },
        { name: "issuer", writable: false, signer: true },
      ],
      args: [],
    },
  ],
  accounts: [
    {
      name: "CredentialAccount",
      discriminator: [163, 33, 82, 244, 191, 35, 220, 78],
    },
  ],
  types: [
    {
      name: "CredentialAccount",
      type: {
        kind: "struct",
        fields: [
          { name: "issuer", type: "pubkey" },
          { name: "recipient", type: "pubkey" },
          { name: "credentialHash", type: "string" },
          { name: "title", type: "string" },
          { name: "status", type: "bool" },
          { name: "issuedAt", type: "i64" },
        ],
      },
    },
  ],
};

/**
 * Get the Anchor provider (requires wallet)
 */
export function getProvider(
  wallet: { publicKey: PublicKey; signTransaction: unknown; signAllTransactions: unknown }
): AnchorProvider {
  const connection = new Connection(SOLANA_RPC_URL, "confirmed");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return new AnchorProvider(connection, wallet as any, {
    commitment: "confirmed",
  });
}

/**
 * Get the Credora Registry program instance
 */
export function getProgram(
  wallet: { publicKey: PublicKey; signTransaction: unknown; signAllTransactions: unknown }
): Program {
  const provider = getProvider(wallet);
  return new Program(CREDORA_IDL, provider);
}
