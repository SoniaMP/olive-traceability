import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { Traza } from "../target/types/traza";
import { Keypair, PublicKey, SystemProgram } from "@solana/web3.js";
import { expect } from "chai";

describe("traza", () => {
  const provider = anchor.AnchorProvider.env();
  anchor.setProvider(provider);

  const program = anchor.workspace.traza as Program<Traza>;

  const authority = provider.wallet;
  const producerKeypair = Keypair.generate();
  const factoryKeypair = Keypair.generate();
  const retailerKeypair = Keypair.generate();
  const consumerKeypair = Keypair.generate();

  const [configPda] = PublicKey.findProgramAddressSync(
    [Buffer.from("config")],
    program.programId,
  );

  const roleRegistryPda = (wallet: PublicKey) =>
    PublicKey.findProgramAddressSync(
      [Buffer.from("role_registry"), wallet.toBuffer()],
      program.programId,
    )[0];

  const pendingRolePda = (wallet: PublicKey) =>
    PublicKey.findProgramAddressSync(
      [Buffer.from("pending_role"), wallet.toBuffer()],
      program.programId,
    )[0];

  const traceTokenPda = (mint: PublicKey) =>
    PublicKey.findProgramAddressSync(
      [Buffer.from("trace_token"), mint.toBuffer()],
      program.programId,
    )[0];

  const tokenBalancePda = (mint: PublicKey, owner: PublicKey) =>
    PublicKey.findProgramAddressSync(
      [Buffer.from("token_balance"), mint.toBuffer(), owner.toBuffer()],
      program.programId,
    )[0];

  const pendingTransferPda = (
    mint: PublicKey,
    from: PublicKey,
    to: PublicKey,
  ) =>
    PublicKey.findProgramAddressSync(
      [
        Buffer.from("pending_transfer"),
        mint.toBuffer(),
        from.toBuffer(),
        to.toBuffer(),
      ],
      program.programId,
    )[0];

  const processPda = (mint: PublicKey, index: number) => {
    const buf = Buffer.alloc(2);
    buf.writeUInt16LE(index);
    return PublicKey.findProgramAddressSync(
      [Buffer.from("process"), mint.toBuffer(), buf],
      program.programId,
    )[0];
  };

  const certificatePda = (mint: PublicKey, index: number) => {
    const buf = Buffer.alloc(2);
    buf.writeUInt16LE(index);
    return PublicKey.findProgramAddressSync(
      [Buffer.from("certificate"), mint.toBuffer(), buf],
      program.programId,
    )[0];
  };

  // Mint used across process/certificate tests
  let factoryMint: Keypair;
  let producerMint: Keypair;

  before(async () => {
    for (const kp of [
      producerKeypair,
      factoryKeypair,
      retailerKeypair,
      consumerKeypair,
    ]) {
      const sig = await provider.connection.requestAirdrop(kp.publicKey, 2e9);
      await provider.connection.confirmTransaction(sig);
    }
  });

  it("Initialize program", async () => {
    await program.methods
      .initialize()
      .accounts({
        programConfig: configPda,
        authority: authority.publicKey,
        systemProgram: SystemProgram.programId,
      })
      .rpc();

    const config = await program.account.programConfig.fetch(configPda);
    expect(config.authority.toString()).to.equal(
      authority.publicKey.toString(),
    );
    expect(config.initialized).to.be.true;
  });

  it("Register and validate all roles", async () => {
    const pairs: [Keypair, object][] = [
      [producerKeypair, { producer: {} }],
      [factoryKeypair, { factory: {} }],
      [retailerKeypair, { retailer: {} }],
      [consumerKeypair, { consumer: {} }],
    ];

    for (const [kp, role] of pairs) {
      await program.methods
        .registerRole(role)
        .accounts({
          pendingRole: pendingRolePda(kp.publicKey),
          roleRegistry: roleRegistryPda(kp.publicKey),
          wallet: kp.publicKey,
          systemProgram: SystemProgram.programId,
        })
        .signers([kp])
        .rpc();

      await program.methods
        .validateRole()
        .accounts({
          programConfig: configPda,
          pendingRole: pendingRolePda(kp.publicKey),
          roleRegistry: roleRegistryPda(kp.publicKey),
          authority: authority.publicKey,
          systemProgram: SystemProgram.programId,
        })
        .rpc();
    }

    const registry = await program.account.roleRegistry.fetch(
      roleRegistryPda(producerKeypair.publicKey),
    );
    expect(registry.role.producer).to.not.be.undefined;
  });

  it("Producer creates token", async () => {
    producerMint = Keypair.generate();
    await program.methods
      .createToken(new anchor.BN(500), "500kg Manzanilla, Finca Los Olivos")
      .accounts({
        traceToken: traceTokenPda(producerMint.publicKey),
        creatorBalance: tokenBalancePda(
          producerMint.publicKey,
          producerKeypair.publicKey,
        ),
        mint: producerMint.publicKey,
        roleRegistry: roleRegistryPda(producerKeypair.publicKey),
        creator: producerKeypair.publicKey,
        systemProgram: SystemProgram.programId,
      })
      .signers([producerKeypair, producerMint])
      .rpc();

    const token = await program.account.traceToken.fetch(
      traceTokenPda(producerMint.publicKey),
    );
    expect(token.totalSupply.toNumber()).to.equal(500);
    expect(token.processCount).to.equal(0);
    expect(token.certificateCount).to.equal(0);
  });

  it("Factory creates token with source", async () => {
    factoryMint = Keypair.generate();
    await program.methods
      .createToken(
        new anchor.BN(100),
        "Aceitunas Manzanilla envasadas 250g",
      )
      .remainingAccounts([
        {
          pubkey: traceTokenPda(producerMint.publicKey),
          isSigner: false,
          isWritable: false,
        },
      ])
      .accounts({
        traceToken: traceTokenPda(factoryMint.publicKey),
        creatorBalance: tokenBalancePda(
          factoryMint.publicKey,
          factoryKeypair.publicKey,
        ),
        mint: factoryMint.publicKey,
        roleRegistry: roleRegistryPda(factoryKeypair.publicKey),
        creator: factoryKeypair.publicKey,
        systemProgram: SystemProgram.programId,
      })
      .signers([factoryKeypair, factoryMint])
      .rpc();

    const token = await program.account.traceToken.fetch(
      traceTokenPda(factoryMint.publicKey),
    );
    expect(token.totalSupply.toNumber()).to.equal(100);
    expect(token.sourceTokens.length).to.equal(1);
  });

  it("Factory records process", async () => {
    await program.methods
      .recordProcess("Recepcion", "Planta Jaen", new anchor.BN(500), new anchor.BN(500), "Lote recibido OK")
      .accounts({
        traceToken: traceTokenPda(factoryMint.publicKey),
        process: processPda(factoryMint.publicKey, 0),
        roleRegistry: roleRegistryPda(factoryKeypair.publicKey),
        operator: factoryKeypair.publicKey,
        systemProgram: SystemProgram.programId,
      })
      .signers([factoryKeypair])
      .rpc();

    const token = await program.account.traceToken.fetch(
      traceTokenPda(factoryMint.publicKey),
    );
    expect(token.processCount).to.equal(1);

    const process = await program.account.process.fetch(
      processPda(factoryMint.publicKey, 0),
    );
    expect(process.processType).to.equal("Recepcion");
    expect(process.location).to.equal("Planta Jaen");
    expect(process.inputQuantity.toNumber()).to.equal(500);
  });

  it("Factory records second process", async () => {
    await program.methods
      .recordProcess("Lavado", "Planta Jaen, Linea 1", new anchor.BN(500), new anchor.BN(490), "Lavado completado")
      .accounts({
        traceToken: traceTokenPda(factoryMint.publicKey),
        process: processPda(factoryMint.publicKey, 1),
        roleRegistry: roleRegistryPda(factoryKeypair.publicKey),
        operator: factoryKeypair.publicKey,
        systemProgram: SystemProgram.programId,
      })
      .signers([factoryKeypair])
      .rpc();

    const token = await program.account.traceToken.fetch(
      traceTokenPda(factoryMint.publicKey),
    );
    expect(token.processCount).to.equal(2);
  });

  it("Factory issues certificate", async () => {
    const expiryDate = Math.floor(Date.now() / 1000) + 365 * 24 * 60 * 60; // 1 year from now

    await program.methods
      .issueCertificate(
        "Organico",
        "CAAE Certificacion",
        "abc123hash456",
        new anchor.BN(expiryDate),
      )
      .accounts({
        traceToken: traceTokenPda(factoryMint.publicKey),
        certificate: certificatePda(factoryMint.publicKey, 0),
        programConfig: configPda,
        roleRegistry: roleRegistryPda(factoryKeypair.publicKey),
        issuerWallet: factoryKeypair.publicKey,
        systemProgram: SystemProgram.programId,
      })
      .signers([factoryKeypair])
      .rpc();

    const token = await program.account.traceToken.fetch(
      traceTokenPda(factoryMint.publicKey),
    );
    expect(token.certificateCount).to.equal(1);

    const cert = await program.account.certificate.fetch(
      certificatePda(factoryMint.publicKey, 0),
    );
    expect(cert.certType).to.equal("Organico");
    expect(cert.issuer).to.equal("CAAE Certificacion");
    expect(cert.status.valid).to.not.be.undefined;
  });

  it("Authority revokes certificate", async () => {
    await program.methods
      .revokeCertificate()
      .accounts({
        programConfig: configPda,
        certificate: certificatePda(factoryMint.publicKey, 0),
        authority: authority.publicKey,
      })
      .rpc();

    const cert = await program.account.certificate.fetch(
      certificatePda(factoryMint.publicKey, 0),
    );
    expect(cert.status.revoked).to.not.be.undefined;
  });

  it("Factory transfer rejected when process_count === 0", async () => {
    const rawMint = Keypair.generate();
    await program.methods
      .createToken(new anchor.BN(10), "Unprocessed token")
      .remainingAccounts([
        {
          pubkey: traceTokenPda(producerMint.publicKey),
          isSigner: false,
          isWritable: false,
        },
      ])
      .accounts({
        traceToken: traceTokenPda(rawMint.publicKey),
        creatorBalance: tokenBalancePda(rawMint.publicKey, factoryKeypair.publicKey),
        mint: rawMint.publicKey,
        roleRegistry: roleRegistryPda(factoryKeypair.publicKey),
        creator: factoryKeypair.publicKey,
        systemProgram: SystemProgram.programId,
      })
      .signers([factoryKeypair, rawMint])
      .rpc();

    try {
      await program.methods
        .initiateTransfer(new anchor.BN(5))
        .accounts({
          traceToken: traceTokenPda(rawMint.publicKey),
          fromBalance: tokenBalancePda(rawMint.publicKey, factoryKeypair.publicKey),
          pendingTransfer: pendingTransferPda(rawMint.publicKey, factoryKeypair.publicKey, retailerKeypair.publicKey),
          fromRoleRegistry: roleRegistryPda(factoryKeypair.publicKey),
          to: retailerKeypair.publicKey,
          toRoleRegistry: roleRegistryPda(retailerKeypair.publicKey),
          from: factoryKeypair.publicKey,
          systemProgram: SystemProgram.programId,
        })
        .signers([factoryKeypair])
        .rpc();
      expect.fail("Should have rejected transfer without processes");
    } catch (err: any) {
      expect(err.error.errorCode.code).to.equal("FactoryTransferRequiresProcess");
    }
  });

  it("Factory transfer rejected when certificate_count === 0", async () => {
    const certMint = Keypair.generate();
    await program.methods
      .createToken(new anchor.BN(10), "Processed but uncertified")
      .remainingAccounts([
        {
          pubkey: traceTokenPda(producerMint.publicKey),
          isSigner: false,
          isWritable: false,
        },
      ])
      .accounts({
        traceToken: traceTokenPda(certMint.publicKey),
        creatorBalance: tokenBalancePda(certMint.publicKey, factoryKeypair.publicKey),
        mint: certMint.publicKey,
        roleRegistry: roleRegistryPda(factoryKeypair.publicKey),
        creator: factoryKeypair.publicKey,
        systemProgram: SystemProgram.programId,
      })
      .signers([factoryKeypair, certMint])
      .rpc();

    await program.methods
      .recordProcess("Lavado", "Planta Jaen", new anchor.BN(10), new anchor.BN(10), "OK")
      .accounts({
        traceToken: traceTokenPda(certMint.publicKey),
        process: processPda(certMint.publicKey, 0),
        roleRegistry: roleRegistryPda(factoryKeypair.publicKey),
        operator: factoryKeypair.publicKey,
        systemProgram: SystemProgram.programId,
      })
      .signers([factoryKeypair])
      .rpc();

    try {
      await program.methods
        .initiateTransfer(new anchor.BN(5))
        .accounts({
          traceToken: traceTokenPda(certMint.publicKey),
          fromBalance: tokenBalancePda(certMint.publicKey, factoryKeypair.publicKey),
          pendingTransfer: pendingTransferPda(certMint.publicKey, factoryKeypair.publicKey, retailerKeypair.publicKey),
          fromRoleRegistry: roleRegistryPda(factoryKeypair.publicKey),
          to: retailerKeypair.publicKey,
          toRoleRegistry: roleRegistryPda(retailerKeypair.publicKey),
          from: factoryKeypair.publicKey,
          systemProgram: SystemProgram.programId,
        })
        .signers([factoryKeypair])
        .rpc();
      expect.fail("Should have rejected transfer without certificates");
    } catch (err: any) {
      expect(err.error.errorCode.code).to.equal("FactoryTransferRequiresCertificate");
    }
  });

  it("Producer -> Factory transfer unaffected by restriction", async () => {
    await program.methods
      .initiateTransfer(new anchor.BN(100))
      .accounts({
        traceToken: traceTokenPda(producerMint.publicKey),
        fromBalance: tokenBalancePda(producerMint.publicKey, producerKeypair.publicKey),
        pendingTransfer: pendingTransferPda(producerMint.publicKey, producerKeypair.publicKey, factoryKeypair.publicKey),
        fromRoleRegistry: roleRegistryPda(producerKeypair.publicKey),
        to: factoryKeypair.publicKey,
        toRoleRegistry: roleRegistryPda(factoryKeypair.publicKey),
        from: producerKeypair.publicKey,
        systemProgram: SystemProgram.programId,
      })
      .signers([producerKeypair])
      .rpc();

    const pending = await program.account.pendingTransfer.fetch(
      pendingTransferPda(producerMint.publicKey, producerKeypair.publicKey, factoryKeypair.publicKey),
    );
    expect(pending.amount.toNumber()).to.equal(100);
  });

  it("Full transfer flow: Factory -> Retailer -> Consumer", async () => {
    // Factory -> Retailer
    await program.methods
      .initiateTransfer(new anchor.BN(50))
      .accounts({
        traceToken: traceTokenPda(factoryMint.publicKey),
        fromBalance: tokenBalancePda(
          factoryMint.publicKey,
          factoryKeypair.publicKey,
        ),
        pendingTransfer: pendingTransferPda(
          factoryMint.publicKey,
          factoryKeypair.publicKey,
          retailerKeypair.publicKey,
        ),
        fromRoleRegistry: roleRegistryPda(factoryKeypair.publicKey),
        to: retailerKeypair.publicKey,
        toRoleRegistry: roleRegistryPda(retailerKeypair.publicKey),
        from: factoryKeypair.publicKey,
        systemProgram: SystemProgram.programId,
      })
      .signers([factoryKeypair])
      .rpc();

    await program.methods
      .acceptTransfer()
      .accounts({
        traceToken: traceTokenPda(factoryMint.publicKey),
        pendingTransfer: pendingTransferPda(
          factoryMint.publicKey,
          factoryKeypair.publicKey,
          retailerKeypair.publicKey,
        ),
        fromBalance: tokenBalancePda(
          factoryMint.publicKey,
          factoryKeypair.publicKey,
        ),
        toBalance: tokenBalancePda(
          factoryMint.publicKey,
          retailerKeypair.publicKey,
        ),
        roleRegistry: roleRegistryPda(retailerKeypair.publicKey),
        to: retailerKeypair.publicKey,
        systemProgram: SystemProgram.programId,
      })
      .signers([retailerKeypair])
      .rpc();

    const retailerBalance = await program.account.tokenBalance.fetch(
      tokenBalancePda(factoryMint.publicKey, retailerKeypair.publicKey),
    );
    expect(retailerBalance.balance.toNumber()).to.equal(50);

    // Retailer -> Consumer
    await program.methods
      .initiateTransfer(new anchor.BN(50))
      .accounts({
        traceToken: traceTokenPda(factoryMint.publicKey),
        fromBalance: tokenBalancePda(
          factoryMint.publicKey,
          retailerKeypair.publicKey,
        ),
        pendingTransfer: pendingTransferPda(
          factoryMint.publicKey,
          retailerKeypair.publicKey,
          consumerKeypair.publicKey,
        ),
        fromRoleRegistry: roleRegistryPda(retailerKeypair.publicKey),
        to: consumerKeypair.publicKey,
        toRoleRegistry: roleRegistryPda(consumerKeypair.publicKey),
        from: retailerKeypair.publicKey,
        systemProgram: SystemProgram.programId,
      })
      .signers([retailerKeypair])
      .rpc();

    await program.methods
      .acceptTransfer()
      .accounts({
        traceToken: traceTokenPda(factoryMint.publicKey),
        pendingTransfer: pendingTransferPda(
          factoryMint.publicKey,
          retailerKeypair.publicKey,
          consumerKeypair.publicKey,
        ),
        fromBalance: tokenBalancePda(
          factoryMint.publicKey,
          retailerKeypair.publicKey,
        ),
        toBalance: tokenBalancePda(
          factoryMint.publicKey,
          consumerKeypair.publicKey,
        ),
        roleRegistry: roleRegistryPda(consumerKeypair.publicKey),
        to: consumerKeypair.publicKey,
        systemProgram: SystemProgram.programId,
      })
      .signers([consumerKeypair])
      .rpc();

    const consumerBalance = await program.account.tokenBalance.fetch(
      tokenBalancePda(factoryMint.publicKey, consumerKeypair.publicKey),
    );
    expect(consumerBalance.balance.toNumber()).to.equal(50);
  });
});
