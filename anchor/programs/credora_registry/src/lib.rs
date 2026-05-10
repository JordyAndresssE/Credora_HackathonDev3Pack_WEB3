// ============================================
// Credora Registry — Solana Anchor Program
// ============================================
//
// This is the Solana smart contract for Credora.
// It registers verifiable credential hashes on-chain.
//
// Instructions:
//   1. issue_credential() — Creates a new credential account
//   2. revoke_credential() — Sets credential status to revoked
//
// Build with:
//   anchor build
//
// Deploy to devnet with:
//   anchor deploy --provider.cluster devnet
//
// ============================================

use anchor_lang::prelude::*;

declare_id!("6uJY72HDkJS8F6fU2oM9U6QSVt4e9Wkoivm75b3Auuxq");

#[program]
pub mod credora_registry {
    use super::*;

    /// Issue a new credential
    /// Creates a PDA account storing the credential proof
    pub fn issue_credential(
        ctx: Context<IssueCredential>,
        recipient_key: Pubkey,
        credential_hash: String,
        title: String,
    ) -> Result<()> {
        require!(credential_hash.len() <= 64, CredoraError::HashTooLong);
        require!(title.len() <= 128, CredoraError::TitleTooLong);

        let credential = &mut ctx.accounts.credential;
        credential.issuer = ctx.accounts.issuer.key();
        credential.recipient = recipient_key;
        credential.credential_hash = credential_hash;
        credential.title = title;
        credential.status = true; // valid
        credential.issued_at = Clock::get()?.unix_timestamp;

        msg!("Credential issued by {} for {}", credential.issuer, credential.recipient);
        Ok(())
    }

    /// Revoke a credential
    /// Only the original issuer can revoke
    pub fn revoke_credential(ctx: Context<RevokeCredential>) -> Result<()> {
        let credential = &mut ctx.accounts.credential;

        require!(
            credential.issuer == ctx.accounts.issuer.key(),
            CredoraError::Unauthorized
        );
        require!(credential.status, CredoraError::AlreadyRevoked);

        credential.status = false; // revoked

        msg!("Credential revoked: {}", credential.title);
        Ok(())
    }
}

// ============================================
// Account Structures
// ============================================

#[derive(Accounts)]
#[instruction(recipient_key: Pubkey, credential_hash: String, title: String)]
pub struct IssueCredential<'info> {
    #[account(
        init,
        payer = issuer,
        space = CredentialAccount::space(&credential_hash, &title),
        seeds = [b"credential", issuer.key().as_ref(), credential_hash.as_bytes()],
        bump
    )]
    pub credential: Account<'info, CredentialAccount>,

    #[account(mut)]
    pub issuer: Signer<'info>,

    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct RevokeCredential<'info> {
    #[account(mut)]
    pub credential: Account<'info, CredentialAccount>,

    pub issuer: Signer<'info>,
}

// ============================================
// Data Account
// ============================================

#[account]
pub struct CredentialAccount {
    pub issuer: Pubkey,           // 32 bytes
    pub recipient: Pubkey,        // 32 bytes
    pub credential_hash: String,  // 4 + len bytes
    pub title: String,            // 4 + len bytes
    pub status: bool,             // 1 byte
    pub issued_at: i64,           // 8 bytes
}

impl CredentialAccount {
    pub fn space(credential_hash: &str, title: &str) -> usize {
        8 +          // discriminator
        32 +         // issuer
        32 +         // recipient
        4 + credential_hash.len() + // credential_hash
        4 + title.len() +           // title
        1 +          // status
        8            // issued_at
    }
}

// ============================================
// Errors
// ============================================

#[error_code]
pub enum CredoraError {
    #[msg("Only the original issuer can perform this action")]
    Unauthorized,
    #[msg("Credential hash must be 64 characters or less")]
    HashTooLong,
    #[msg("Title must be 128 characters or less")]
    TitleTooLong,
    #[msg("Credential is already revoked")]
    AlreadyRevoked,
}
