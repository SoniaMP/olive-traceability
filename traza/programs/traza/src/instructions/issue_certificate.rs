use anchor_lang::prelude::*;
use crate::error;
use crate::state::*;

pub fn handler(
    ctx: Context<IssueCertificate>,
    cert_type: String,
    issuer_name: String,
    document_hash: String,
    expiry_date: i64,
) -> Result<()> {
    require!(
        cert_type.len() <= Certificate::CERT_TYPE_MAX_LEN,
        error::TrazaError::CertTypeTooLong
    );
    require!(
        issuer_name.len() <= Certificate::ISSUER_MAX_LEN,
        error::TrazaError::IssuerTooLong
    );
    require!(
        document_hash.len() <= Certificate::DOCUMENT_HASH_MAX_LEN,
        error::TrazaError::DocumentHashTooLong
    );

    let clock = Clock::get()?;
    require!(
        expiry_date > clock.unix_timestamp,
        error::TrazaError::InvalidExpiryDate
    );

    // Verify issuer is Authority or Factory
    let issuer_role = &ctx.accounts.role_registry.role;
    let is_authority = ctx.accounts.program_config.authority
        == ctx.accounts.issuer_wallet.key();
    require!(
        is_authority || *issuer_role == Role::Factory,
        error::TrazaError::UnauthorizedCertificateIssuer
    );

    let trace_token = &mut ctx.accounts.trace_token;
    let count = trace_token.certificate_count;

    let (_, bump) = Pubkey::find_program_address(
        &[
            b"certificate",
            trace_token.mint.as_ref(),
            &count.to_le_bytes(),
        ],
        ctx.program_id,
    );

    let cert = &mut ctx.accounts.certificate;
    cert.token_mint = trace_token.mint;
    cert.cert_type = cert_type;
    cert.issuer = issuer_name;
    cert.issuer_wallet = ctx.accounts.issuer_wallet.key();
    cert.document_hash = document_hash;
    cert.issued_date = clock.unix_timestamp;
    cert.expiry_date = expiry_date;
    cert.status = CertificateStatus::Valid;
    cert.bump = bump;

    trace_token.certificate_count = count
        .checked_add(1)
        .ok_or(error::TrazaError::InvalidAmount)?;

    msg!(
        "Certificate issued: token={:?}, type={}, index={}",
        cert.token_mint,
        cert.cert_type,
        count
    );
    Ok(())
}

#[derive(Accounts)]
pub struct IssueCertificate<'info> {
    #[account(
        mut,
        seeds = [b"trace_token", trace_token.mint.as_ref()],
        bump = trace_token.bump
    )]
    pub trace_token: Account<'info, TraceToken>,

    #[account(
        init,
        payer = issuer_wallet,
        space = 8 + Certificate::LEN,
        seeds = [
            b"certificate",
            trace_token.mint.as_ref(),
            &trace_token.certificate_count.to_le_bytes()
        ],
        bump
    )]
    pub certificate: Account<'info, Certificate>,

    #[account(
        seeds = [b"config"],
        bump = program_config.bump
    )]
    pub program_config: Account<'info, ProgramConfig>,

    #[account(
        seeds = [b"role_registry", issuer_wallet.key().as_ref()],
        bump = role_registry.bump
    )]
    pub role_registry: Account<'info, RoleRegistry>,

    #[account(mut)]
    pub issuer_wallet: Signer<'info>,

    pub system_program: Program<'info, System>,
}
