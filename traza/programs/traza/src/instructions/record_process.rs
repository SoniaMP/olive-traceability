use anchor_lang::prelude::*;
use crate::error;
use crate::state::*;

pub fn handler(
    ctx: Context<RecordProcess>,
    process_type: String,
    location: String,
    input_quantity: u64,
    output_quantity: u64,
    metadata: String,
) -> Result<()> {
    require!(
        process_type.len() <= Process::PROCESS_TYPE_MAX_LEN,
        error::TrazaError::ProcessTypeTooLong
    );
    require!(
        location.len() <= Process::LOCATION_MAX_LEN,
        error::TrazaError::LocationTooLong
    );
    require!(
        metadata.len() <= Process::METADATA_MAX_LEN,
        error::TrazaError::ProcessMetadataTooLong
    );

    let clock = Clock::get()?;
    let trace_token = &mut ctx.accounts.trace_token;
    let count = trace_token.process_count;

    let (_, bump) = Pubkey::find_program_address(
        &[
            b"process",
            trace_token.mint.as_ref(),
            &count.to_le_bytes(),
        ],
        ctx.program_id,
    );

    let process = &mut ctx.accounts.process;
    process.token_mint = trace_token.mint;
    process.process_type = process_type;
    process.operator = ctx.accounts.operator.key();
    process.location = location;
    process.input_quantity = input_quantity;
    process.output_quantity = output_quantity;
    process.metadata = metadata;
    process.timestamp = clock.unix_timestamp;
    process.bump = bump;

    trace_token.process_count = count
        .checked_add(1)
        .ok_or(error::TrazaError::InvalidAmount)?;

    msg!(
        "Process recorded: token={:?}, type={}, index={}",
        process.token_mint,
        process.process_type,
        count
    );
    Ok(())
}

#[derive(Accounts)]
pub struct RecordProcess<'info> {
    #[account(
        mut,
        seeds = [b"trace_token", trace_token.mint.as_ref()],
        bump = trace_token.bump
    )]
    pub trace_token: Account<'info, TraceToken>,

    #[account(
        init,
        payer = operator,
        space = 8 + Process::LEN,
        seeds = [
            b"process",
            trace_token.mint.as_ref(),
            &trace_token.process_count.to_le_bytes()
        ],
        bump
    )]
    pub process: Account<'info, Process>,

    #[account(
        seeds = [b"role_registry", operator.key().as_ref()],
        bump = role_registry.bump,
        constraint = role_registry.role == Role::Factory
            @ error::TrazaError::InvalidCreatorRole
    )]
    pub role_registry: Account<'info, RoleRegistry>,

    #[account(mut)]
    pub operator: Signer<'info>,

    pub system_program: Program<'info, System>,
}
