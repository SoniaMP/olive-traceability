use anchor_lang::prelude::*;

#[derive(AnchorSerialize, AnchorDeserialize, Clone, PartialEq, Eq)]
pub enum CertificateStatus {
    Valid,
    Expired,
    Revoked,
}

#[account]
pub struct Certificate {
    pub token_mint: Pubkey,
    pub cert_type: String,
    pub issuer: String,
    pub issuer_wallet: Pubkey,
    pub document_hash: String,
    pub issued_date: i64,
    pub expiry_date: i64,
    pub status: CertificateStatus,
    pub bump: u8,
}

impl Certificate {
    pub const CERT_TYPE_MAX_LEN: usize = 64;
    pub const ISSUER_MAX_LEN: usize = 64;
    pub const DOCUMENT_HASH_MAX_LEN: usize = 64;

    // token_mint(32) + cert_type(4+64) + issuer(4+64) + issuer_wallet(32)
    // + document_hash(4+64) + issued_date(8) + expiry_date(8)
    // + status(1+3 padding=4) + bump(1)
    pub const LEN: usize = 32
        + (4 + Self::CERT_TYPE_MAX_LEN)
        + (4 + Self::ISSUER_MAX_LEN)
        + 32
        + (4 + Self::DOCUMENT_HASH_MAX_LEN)
        + 8
        + 8
        + 4
        + 1;
}
