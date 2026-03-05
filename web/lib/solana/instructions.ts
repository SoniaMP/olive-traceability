import { PublicKey, SystemProgram, Keypair } from "@solana/web3.js";
import { Program } from "@coral-xyz/anchor";
import BN from "bn.js";
import { Traza } from "@/types/traza";
import {
  getRoleRegistryPDA,
  getPendingRolePDA,
  getConfigPDA,
  getTraceTokenPDA,
  getPendingTransferPDA,
  getTokenBalancePDA,
  getProcessPDA,
  getCertificatePDA,
} from "@/lib/utils/pda";

export type Role = Traza["types"][6]["type"]["variants"][number]["name"];

/**
 * Register a role request
 */
export async function registerRole(
  program: Program<Traza>,
  wallet: PublicKey,
  role: Role,
): Promise<string> {
  const [pendingRolePDA] = getPendingRolePDA(wallet);
  const [roleRegistryPDA] = getRoleRegistryPDA(wallet);

  const roleVariant: any = {};
  roleVariant[role] = {};

  const tx = await program.methods
    .registerRole(roleVariant)
    .accounts({
      pendingRole: pendingRolePDA,
      roleRegistry: roleRegistryPDA,
      wallet: wallet,
      systemProgram: SystemProgram.programId,
    } as any)
    .rpc();

  return tx;
}

/**
 * Validate a pending role registration (authority only)
 */
export async function validateRole(
  program: Program<Traza>,
  authority: PublicKey,
  targetWallet: PublicKey,
): Promise<string> {
  const [configPDA] = getConfigPDA();
  const [pendingRolePDA] = getPendingRolePDA(targetWallet);
  const [roleRegistryPDA] = getRoleRegistryPDA(targetWallet);

  const tx = await program.methods
    .validateRole()
    .accounts({
      programConfig: configPDA,
      pendingRole: pendingRolePDA,
      roleRegistry: roleRegistryPDA,
      authority: authority,
      systemProgram: SystemProgram.programId,
    } as any)
    .rpc();

  return tx;
}

/**
 * Initialize the program (authority only)
 */
export async function initializeProgram(
  program: Program<Traza>,
  authority: PublicKey,
): Promise<string> {
  const [configPDA] = getConfigPDA();

  const tx = await program.methods
    .initialize()
    .accounts({
      programConfig: configPDA,
      authority: authority,
      systemProgram: SystemProgram.programId,
    } as any)
    .rpc({ skipPreflight: true });

  return tx;
}

/**
 * Create a new token
 */
export async function createToken(
  program: Program<Traza>,
  creator: PublicKey,
  mint: Keypair,
  amount: bigint,
  metadata: string,
  sourceTokenMints?: PublicKey[],
): Promise<string> {
  const [traceTokenPDA] = getTraceTokenPDA(mint.publicKey);
  const [creatorBalancePDA] = getTokenBalancePDA(mint.publicKey, creator);
  const [roleRegistryPDA] = getRoleRegistryPDA(creator);

  const tx = await program.methods
    .createToken(new BN(amount.toString()), metadata)
    .accounts({
      traceToken: traceTokenPDA,
      creatorBalance: creatorBalancePDA,
      mint: mint.publicKey,
      roleRegistry: roleRegistryPDA,
      creator: creator,
      systemProgram: SystemProgram.programId,
    } as any)
    .signers([mint])
    .remainingAccounts(
      (sourceTokenMints || []).map((mintPk) => ({
        pubkey: getTraceTokenPDA(mintPk)[0],
        isSigner: false,
        isWritable: false,
      })),
    )
    .rpc();

  return tx;
}

/**
 * Initiate a token transfer
 */
export async function initiateTransfer(
  program: Program<Traza>,
  from: PublicKey,
  to: PublicKey,
  tokenMint: PublicKey,
  amount: bigint,
): Promise<string> {
  const [traceTokenPDA] = getTraceTokenPDA(tokenMint);
  const [fromBalancePDA] = getTokenBalancePDA(tokenMint, from);
  const [pendingTransferPDA] = getPendingTransferPDA(tokenMint, from, to);
  const [fromRoleRegistryPDA] = getRoleRegistryPDA(from);
  const [toRoleRegistryPDA] = getRoleRegistryPDA(to);

  const tx = await program.methods
    .initiateTransfer(new BN(amount.toString()))
    .accounts({
      traceToken: traceTokenPDA,
      fromBalance: fromBalancePDA,
      pendingTransfer: pendingTransferPDA,
      fromRoleRegistry: fromRoleRegistryPDA,
      to: to,
      toRoleRegistry: toRoleRegistryPDA,
      from: from,
      systemProgram: SystemProgram.programId,
    } as any)
    .rpc();

  return tx;
}

/**
 * Accept a pending token transfer
 */
export async function acceptTransfer(
  program: Program<Traza>,
  receiver: PublicKey,
  tokenMint: PublicKey,
  sender: PublicKey,
): Promise<string> {
  const [traceTokenPDA] = getTraceTokenPDA(tokenMint);
  const [fromBalancePDA] = getTokenBalancePDA(tokenMint, sender);
  const [toBalancePDA] = getTokenBalancePDA(tokenMint, receiver);
  const [pendingTransferPDA] = getPendingTransferPDA(
    tokenMint,
    sender,
    receiver,
  );
  const [roleRegistryPDA] = getRoleRegistryPDA(receiver);

  const tx = await program.methods
    .acceptTransfer()
    .accounts({
      traceToken: traceTokenPDA,
      pendingTransfer: pendingTransferPDA,
      fromBalance: fromBalancePDA,
      toBalance: toBalancePDA,
      roleRegistry: roleRegistryPDA,
      to: receiver,
      systemProgram: SystemProgram.programId,
    } as any)
    .rpc();

  return tx;
}

/**
 * Record a process for a token (Factory only)
 */
export async function recordProcess(
  program: Program<Traza>,
  operator: PublicKey,
  tokenMint: PublicKey,
  processCount: number,
  processType: string,
  location: string,
  inputQuantity: bigint,
  outputQuantity: bigint,
  metadata: string,
): Promise<string> {
  const [traceTokenPDA] = getTraceTokenPDA(tokenMint);
  const [processPDA] = getProcessPDA(tokenMint, processCount);
  const [roleRegistryPDA] = getRoleRegistryPDA(operator);

  const tx = await program.methods
    .recordProcess(
      processType,
      location,
      new BN(inputQuantity.toString()),
      new BN(outputQuantity.toString()),
      metadata,
    )
    .accounts({
      traceToken: traceTokenPDA,
      process: processPDA,
      roleRegistry: roleRegistryPDA,
      operator: operator,
      systemProgram: SystemProgram.programId,
    } as any)
    .rpc();

  return tx;
}

/**
 * Issue a certificate for a token
 */
export async function issueCertificate(
  program: Program<Traza>,
  issuerWallet: PublicKey,
  tokenMint: PublicKey,
  certCount: number,
  certType: string,
  issuerName: string,
  documentHash: string,
  expiryDate: number,
): Promise<string> {
  const [traceTokenPDA] = getTraceTokenPDA(tokenMint);
  const [certificatePDA] = getCertificatePDA(tokenMint, certCount);
  const [configPDA] = getConfigPDA();
  const [roleRegistryPDA] = getRoleRegistryPDA(issuerWallet);

  const tx = await program.methods
    .issueCertificate(
      certType,
      issuerName,
      documentHash,
      new BN(expiryDate),
    )
    .accounts({
      traceToken: traceTokenPDA,
      certificate: certificatePDA,
      programConfig: configPDA,
      roleRegistry: roleRegistryPDA,
      issuerWallet: issuerWallet,
      systemProgram: SystemProgram.programId,
    } as any)
    .rpc();

  return tx;
}

/**
 * Revoke a certificate (Authority only)
 */
export async function revokeCertificate(
  program: Program<Traza>,
  authority: PublicKey,
  certificateAddress: PublicKey,
): Promise<string> {
  const [configPDA] = getConfigPDA();

  const tx = await program.methods
    .revokeCertificate()
    .accounts({
      programConfig: configPDA,
      certificate: certificateAddress,
      authority: authority,
    } as any)
    .rpc();

  return tx;
}
