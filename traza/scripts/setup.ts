import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { Traza } from "../target/types/traza";
import {
  Keypair,
  PublicKey,
  SystemProgram,
  Connection,
} from "@solana/web3.js";
import * as fs from "fs";
import * as path from "path";

const AIRDROP_AMOUNT = 2e9; // 2 SOL
const KEYS_DIR = path.join(__dirname, "..", "keys");

function loadKeypair(name: string): Keypair {
  const filePath = path.join(KEYS_DIR, `${name}.json`);
  const raw = JSON.parse(fs.readFileSync(filePath, "utf-8"));
  return Keypair.fromSecretKey(Uint8Array.from(raw));
}

const pdas = {
  config: (programId: PublicKey) =>
    PublicKey.findProgramAddressSync(
      [Buffer.from("config")],
      programId,
    )[0],
  roleRegistry: (wallet: PublicKey, programId: PublicKey) =>
    PublicKey.findProgramAddressSync(
      [Buffer.from("role_registry"), wallet.toBuffer()],
      programId,
    )[0],
  pendingRole: (wallet: PublicKey, programId: PublicKey) =>
    PublicKey.findProgramAddressSync(
      [Buffer.from("pending_role"), wallet.toBuffer()],
      programId,
    )[0],
  traceToken: (mint: PublicKey, programId: PublicKey) =>
    PublicKey.findProgramAddressSync(
      [Buffer.from("trace_token"), mint.toBuffer()],
      programId,
    )[0],
  tokenBalance: (
    mint: PublicKey,
    owner: PublicKey,
    programId: PublicKey,
  ) =>
    PublicKey.findProgramAddressSync(
      [
        Buffer.from("token_balance"),
        mint.toBuffer(),
        owner.toBuffer(),
      ],
      programId,
    )[0],
};

async function airdrop(
  connection: Connection,
  pubkey: PublicKey,
  amount: number,
): Promise<void> {
  const sig = await connection.requestAirdrop(pubkey, amount);
  await connection.confirmTransaction(sig);
}

async function main() {
  const connection = new Connection(
    "http://127.0.0.1:8899",
    "confirmed",
  );

  const authority = loadKeypair("authority");
  const producer = loadKeypair("producer");
  const factory = loadKeypair("factory");
  const retailer = loadKeypair("retailer");
  const consumer = loadKeypair("consumer");

  const wallet = new anchor.Wallet(authority);
  const provider = new anchor.AnchorProvider(connection, wallet, {
    commitment: "confirmed",
  });
  anchor.setProvider(provider);

  const idl = JSON.parse(
    fs.readFileSync(
      path.join(__dirname, "..", "target", "idl", "traza.json"),
      "utf-8",
    ),
  );
  const program = new Program<Traza>(idl, provider);
  const pid = program.programId;
  const configPda = pdas.config(pid);

  // 1. Airdrop SOL to all wallets
  console.log("Airdropping SOL...");
  const allKeypairs = [
    authority,
    producer,
    factory,
    retailer,
    consumer,
  ];
  for (const kp of allKeypairs) {
    await airdrop(connection, kp.publicKey, AIRDROP_AMOUNT);
    console.log(`  ${kp.publicKey.toBase58()} -> 2 SOL`);
  }

  // 2. Initialize program
  console.log("\nInitializing program...");
  await program.methods
    .initialize()
    .accountsPartial({
      programConfig: configPda,
      authority: authority.publicKey,
      systemProgram: SystemProgram.programId,
    })
    .rpc();
  console.log(`  Authority: ${authority.publicKey.toBase58()}`);

  // 3. Register and validate all roles
  console.log("\nRegistering roles...");
  type RoleVariant =
    | { producer: Record<string, never> }
    | { factory: Record<string, never> }
    | { retailer: Record<string, never> }
    | { consumer: Record<string, never> };

  const roles: [Keypair, string, RoleVariant][] = [
    [producer, "Producer", { producer: {} }],
    [factory, "Factory", { factory: {} }],
    [retailer, "Retailer", { retailer: {} }],
    [consumer, "Consumer", { consumer: {} }],
  ];

  for (const [kp, name, role] of roles) {
    await program.methods
      .registerRole(role)
      .accountsPartial({
        pendingRole: pdas.pendingRole(kp.publicKey, pid),
        roleRegistry: pdas.roleRegistry(kp.publicKey, pid),
        wallet: kp.publicKey,
        systemProgram: SystemProgram.programId,
      })
      .signers([kp])
      .rpc();

    await program.methods
      .validateRole()
      .accountsPartial({
        programConfig: configPda,
        pendingRole: pdas.pendingRole(kp.publicKey, pid),
        roleRegistry: pdas.roleRegistry(kp.publicKey, pid),
        authority: authority.publicKey,
        systemProgram: SystemProgram.programId,
      })
      .rpc();

    console.log(`  ${name}: ${kp.publicKey.toBase58()}`);
  }

  // 4. Create a sample token for the producer
  console.log("\nCreating sample producer token...");
  const producerMint = Keypair.generate();
  await program.methods
    .createToken(
      new anchor.BN(1000),
      "1000kg Picual, Finca El Olivar, Jaen",
    )
    .accountsPartial({
      traceToken: pdas.traceToken(producerMint.publicKey, pid),
      creatorBalance: pdas.tokenBalance(
        producerMint.publicKey,
        producer.publicKey,
        pid,
      ),
      mint: producerMint.publicKey,
      roleRegistry: pdas.roleRegistry(producer.publicKey, pid),
      creator: producer.publicKey,
      systemProgram: SystemProgram.programId,
    })
    .signers([producer, producerMint])
    .rpc();

  console.log(`  Mint: ${producerMint.publicKey.toBase58()}`);
  console.log(`  Metadata: 1000kg Picual, Finca El Olivar, Jaen`);

  console.log("\nSetup complete!");
}

main().catch((err) => {
  console.error("Setup failed:", err);
  process.exit(1);
});
