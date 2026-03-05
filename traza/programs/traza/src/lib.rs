use anchor_lang::prelude::*;

pub mod error;
pub mod instructions;
pub mod state;

use instructions::*;
use state::*;

declare_id!("CmEQhrBuMMbcNZb2koJuvQcBdYbsF6oczgzgZmLbvCVt");

#[program]
pub mod traza {
    use super::*;

    pub fn initialize(ctx: Context<Initialize>) -> Result<()> {
        instructions::initialize::handler(ctx)
    }

    pub fn register_role(
        ctx: Context<RegisterRole>,
        requested_role: Role,
    ) -> Result<()> {
        instructions::register_role::handler(ctx, requested_role)
    }

    pub fn validate_role(ctx: Context<ValidateRole>) -> Result<()> {
        instructions::validate_role::handler(ctx)
    }

    pub fn create_token(
        ctx: Context<CreateToken>,
        amount: u64,
        metadata: String,
    ) -> Result<()> {
        instructions::create_token::handler(ctx, amount, metadata)
    }

    pub fn initiate_transfer(
        ctx: Context<InitiateTransfer>,
        amount: u64,
    ) -> Result<()> {
        instructions::initiate_transfer::handler(ctx, amount)
    }

    pub fn accept_transfer(ctx: Context<AcceptTransfer>) -> Result<()> {
        instructions::accept_transfer::handler(ctx)
    }

    pub fn record_process(
        ctx: Context<RecordProcess>,
        process_type: String,
        location: String,
        input_quantity: u64,
        output_quantity: u64,
        metadata: String,
    ) -> Result<()> {
        instructions::record_process::handler(
            ctx,
            process_type,
            location,
            input_quantity,
            output_quantity,
            metadata,
        )
    }

    pub fn issue_certificate(
        ctx: Context<IssueCertificate>,
        cert_type: String,
        issuer_name: String,
        document_hash: String,
        expiry_date: i64,
    ) -> Result<()> {
        instructions::issue_certificate::handler(
            ctx,
            cert_type,
            issuer_name,
            document_hash,
            expiry_date,
        )
    }

    pub fn revoke_certificate(
        ctx: Context<RevokeCertificate>,
    ) -> Result<()> {
        instructions::revoke_certificate::handler(ctx)
    }
}
