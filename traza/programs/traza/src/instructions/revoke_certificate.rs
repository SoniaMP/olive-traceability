use anchor_lang::prelude::*;
use crate::error;
use crate::state::*;

pub fn handler(ctx: Context<RevokeCertificate>) -> Result<()> {
    let cert = &mut ctx.accounts.certificate;
    require!(
        cert.status != CertificateStatus::Revoked,
        error::TrazaError::CertificateAlreadyRevoked
    );

    cert.status = CertificateStatus::Revoked;

    msg!(
        "Certificate revoked: token={:?}, type={}",
        cert.token_mint,
        cert.cert_type
    );
    Ok(())
}

#[derive(Accounts)]
pub struct RevokeCertificate<'info> {
    #[account(
        seeds = [b"config"],
        bump = program_config.bump,
        constraint = program_config.authority == authority.key()
            @ error::TrazaError::UnauthorizedAuthority
    )]
    pub program_config: Account<'info, ProgramConfig>,

    #[account(mut)]
    pub certificate: Account<'info, Certificate>,

    #[account(mut)]
    pub authority: Signer<'info>,
}
