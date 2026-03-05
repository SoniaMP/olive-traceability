use anchor_lang::prelude::*;

#[account]
pub struct Process {
    pub token_mint: Pubkey,
    pub process_type: String,
    pub operator: Pubkey,
    pub location: String,
    pub input_quantity: u64,
    pub output_quantity: u64,
    pub metadata: String,
    pub timestamp: i64,
    pub bump: u8,
}

impl Process {
    pub const PROCESS_TYPE_MAX_LEN: usize = 64;
    pub const LOCATION_MAX_LEN: usize = 64;
    pub const METADATA_MAX_LEN: usize = 128;

    // token_mint(32) + process_type(4+64) + operator(32) + location(4+64)
    // + input_quantity(8) + output_quantity(8) + metadata(4+128)
    // + timestamp(8) + bump(1)
    pub const LEN: usize = 32
        + (4 + Self::PROCESS_TYPE_MAX_LEN)
        + 32
        + (4 + Self::LOCATION_MAX_LEN)
        + 8
        + 8
        + (4 + Self::METADATA_MAX_LEN)
        + 8
        + 1;
}
