# Credora — AI-Powered Verified Skill Passport on Solana

**Credora** is a decentralized, AI-enhanced platform where institutions, universities, bootcamps, and hackathons can issue verifiable skill credentials for students and professionals. By leveraging Solana for on-chain verification and Artificial Intelligence for content enhancement, Credora turns every achievement into a robust, shareable professional profile.

---

## 🚀 The Problem & Our Solution

**The Problem:** Today, skills and achievements are scattered across easily forged PDFs, lost emails, and unverified LinkedIn profiles. It is difficult for employers or institutions to quickly verify a person's real skills.

**The Solution:** Credora allows issuers to create credentials that are securely registered on the Solana blockchain. Our AI engine automatically enhances descriptions and extracts key skills (e.g., Rust, React, AI), creating a comprehensive and verifiable "Skill Passport." 

---

## ✨ Key Features

- **AI-Enhanced Credentials:** Automatically generate professional descriptions, extract skill tags, and create LinkedIn summaries from basic input.
- **On-Chain Verification (Solana):** Register lightweight, immutable proofs (hashes) of credentials on Solana Devnet using an Anchor Rust program.
- **Instant Public Verification:** Anyone can verify the authenticity of a credential, its issuer, and its status via a public link.
- **Verified Skill Passport:** A consolidated, shareable profile showcasing a user's verified skills, credentials, and achievements.
- **Seamless Web3 Onboarding:** Connect with popular Solana wallets like Phantom, Backpack, or Solflare.

---

## 🛠 Tech Stack

**Frontend (Web App)**
- Next.js (React)
- TypeScript
- Tailwind CSS & shadcn/ui
- Framer Motion

**Blockchain (Verification Layer)**
- Solana (Devnet)
- Rust & Anchor Framework
- `@solana/web3.js` & Wallet Adapter

**Backend & Database**
- Vercel Serverless API Routes
- Supabase (PostgreSQL for metadata)
- AI Integration (OpenAI / Gemini / Claude)

---

## 📂 Project Structure

```
credora/
│
├── app/                  # Next.js App Router (Pages & API)
│   ├── api/              # Serverless functions (AI, Hash, Credentials)
│   ├── issue/            # Issuer dashboard
│   ├── verify/[id]/      # Public verification page
│   └── passport/[wallet]/# Skill Passport profile
│
├── components/           # Reusable UI components (shadcn, Tailwind)
│
├── lib/                  # Utilities (Solana, Anchor, Supabase, AI)
│
└── anchor/               # Solana Rust smart contracts
    └── programs/
        └── credora_registry/
```

---

## 🔗 Solana Smart Contract (`credora_registry`)

The core of Credora's verification is a lightweight Anchor program deployed on Solana Devnet.

**Main Account:** `CredentialAccount`
- `issuer`: Pubkey
- `recipient`: Pubkey
- `credential_hash`: String
- `title`: String
- `status`: bool (Valid/Revoked)
- `issued_at`: i64

**Core Instructions:**
1. `issue_credential()`
2. `revoke_credential()`

---

## 💻 How It Works (User Flows)

**For Issuers:**
1. Connect Solana Wallet.
2. Fill out student and achievement details.
3. Use the **"Generate with AI"** button to enrich the description and extract skills.
4. Click **"Issue on Solana"** to sign the transaction and register the credential hash on Devnet.
5. Share the generated verification link.

**For Students/Professionals:**
1. Receive your verified credential link.
2. View your updated **Skill Passport**.
3. Share your profile directly with recruiters or add it to LinkedIn.

**For Verifiers:**
1. Open the public verification link.
2. See the "Verified on Solana" status, issuer details, and extracted skills.
3. View the transaction signature directly on the Solana Explorer.

---

## 🎨 Design & Aesthetics

Credora is designed to look like a premium, modern Web3 startup. 
- **Theme:** Elegant Dark Mode with Glassmorphism cards.
- **Colors:** Deep background (`#080A12`), Purple (`#7C3AED`) & Cyan (`#06B6D4`) accents.
- **Vibe:** Clean, professional, and dynamic with smooth Framer Motion animations.

---

## 🚀 Getting Started

*(Instructions for local setup, environment variables, and deployment will go here once the initial scaffolding is complete.)*

---
*Built for the Solana AI Hackathon.*
