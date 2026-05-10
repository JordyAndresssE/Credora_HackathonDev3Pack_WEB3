// ============================================
// Credora - Core Type Definitions
// ============================================

import { PublicKey } from "@solana/web3.js";

// --- Issuer Types ---

export type IssuerType =
  | "university"
  | "bootcamp"
  | "hackathon"
  | "company"
  | "community"
  | "online_course"
  | "other";

export type IssuerStatus = "pending" | "verified" | "rejected";

export interface VerifiedIssuer {
  id: string;
  organization_name: string;
  issuer_wallet: string;
  website: string;
  institutional_email: string;
  country: string;
  issuer_type: IssuerType;
  status: IssuerStatus;
  created_at: string;
  updated_at: string;
}

// --- Credential Types ---

export type CredentialType =
  | "course"
  | "hackathon"
  | "certification"
  | "internship"
  | "project"
  | "workshop"
  | "award"
  | "other";

export type CredentialStatus = "valid" | "revoked";

export type CredentialLevel = "beginner" | "intermediate" | "advanced";

export type IssuerVerificationStatus = "verified" | "unverified" | "pending";

export interface Credential {
  id: string;
  credential_pda?: string;
  transaction_signature?: string;
  issuer_wallet: string;
  recipient_wallet: string;
  issuer_organization_name?: string;
  issuer_website?: string;
  issuer_type?: IssuerType;
  issuer_verification_status?: IssuerVerificationStatus;
  recipient_name: string;
  // legacy fields still in DB
  issuer_name?: string;
  title: string;
  credential_type?: CredentialType;
  // legacy type field
  type?: CredentialType;
  basic_description?: string;
  // legacy description field
  description?: string;
  ai_description?: string;
  // legacy professional_description
  professional_description?: string;
  linkedin_summary?: string;
  skills: string[];
  level?: CredentialLevel;
  credential_hash: string;
  status: CredentialStatus;
  issued_at: string;
  created_at?: string;
  updated_at?: string;
  // legacy fields
  evidence_url?: string;
  program_id?: string;
  on_chain_address?: string;
  recommended_level?: string;
}

// --- AI Generation Types ---

export interface AIGeneratedContent {
  professionalDescription: string;
  skills: string[];
  linkedinSummary: string;
  level: "Beginner" | "Intermediate" | "Advanced";
  category: string;
}

export interface AIGenerateRequest {
  title: string;
  type: CredentialType;
  description: string;
  issuerName: string;
  recipientName: string;
  skills?: string[];
}

// --- Credential Form Types ---

export interface CredentialFormData {
  recipientName: string;
  recipientWallet: string;
  title: string;
  credentialType: CredentialType;
  basicDescription: string;
  issuerName: string;
  skills: string[];
  evidenceUrl?: string;
}

// --- On-chain Account Types ---

export interface OnChainCredential {
  issuer: PublicKey;
  recipient: PublicKey;
  credentialHash: string;
  title: string;
  status: boolean; // true = valid, false = revoked
  issuedAt: number; // Unix timestamp (i64)
}

// --- Passport / Profile Types ---

export interface SkillPassportData {
  wallet: string;
  name: string;
  credentials: Credential[];
  skills: SkillAggregate[];
  totalCredentials: number;
  verifiedSince?: string;
}

export interface SkillAggregate {
  name: string;
  count: number; // how many credentials mention this skill
  level?: CredentialLevel;
}

// --- API Response Types ---

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

// --- Verification Types ---

export interface VerificationResult {
  isValid: boolean;
  credential: Credential | null;
  onChainData: OnChainCredential | null;
  explorerUrl: string;
}

// --- Issuer Application Form ---

export interface IssuerApplicationFormData {
  organizationName: string;
  website: string;
  institutionalEmail: string;
  country: string;
  issuerType: IssuerType;
  issuerWallet: string;
}
