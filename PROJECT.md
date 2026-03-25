# Olive Traceability

Decentralized supply chain traceability system for olive products built on **Solana**. Tracks products from producer to consumer with full transparency and immutability on blockchain.

## Architecture

```
Producer → Factory → Retailer → Consumer
```

Each actor has a role validated by an authority. Products (trace tokens) flow through the chain with recorded processes and quality certificates at each step.

## Tech Stack

| Layer      | Technology                                                  |
| ---------- | ----------------------------------------------------------- |
| Frontend   | Next.js 16, React 19, TypeScript 5, Tailwind CSS 4         |
| Blockchain | Solana, Anchor 0.32.1, Rust 1.89.0                         |
| Wallets    | `@solana/wallet-adapter` (Phantom, Solflare, etc.)          |
| Testing    | Mocha + ts-mocha, Chai (smart contract), ESLint (frontend)  |
| Dev tools  | Solana test validator (localnet), ngrok (tunnel for mobile)  |

## Project Structure

```
olive-traceability/
├── web/                        # Next.js frontend
│   ├── app/                    # Pages (landing, register-role, dashboards)
│   │   └── dashboard/          # Producer, Factory, Retailer, Consumer, Authority
│   ├── components/             # UI components (common, layout, token, transfer, process, certificate)
│   ├── lib/
│   │   ├── context/            # WalletProvider, ProgramProvider, RoleProvider
│   │   ├── hooks/              # useRole, useTokens, useTransfers, useCertificates...
│   │   ├── solana/             # constants.ts, instructions.ts
│   │   └── utils/              # pda.ts, format.ts, validation.ts, tokenTraceability.ts
│   └── types/                  # IDL types (traza.ts, traza.json)
│
├── traza/                      # Solana smart contract (Anchor)
│   ├── programs/traza/src/
│   │   ├── lib.rs              # Program entry point
│   │   ├── instructions/       # initialize, register_role, validate_role, create_token,
│   │   │                       # initiate_transfer, accept_transfer, record_process,
│   │   │                       # issue_certificate, revoke_certificate
│   │   └── state/              # Account structures (config, roles, tokens, transfers, etc.)
│   ├── tests/traza.ts          # Integration tests
│   ├── scripts/setup.ts        # Initialize program + create test roles
│   └── keys/                   # Test keypairs (authority, producer, factory, retailer, consumer)
│
└── test-ledger/                # Solana local validator state (generated)
```

## Prerequisites

- **Node.js** (v18+) and npm
- **Rust** 1.89.0 (`rustup` recommended)
- **Solana CLI** ([install guide](https://docs.solanalabs.com/cli/install))
- **Anchor CLI** 0.32.1 ([install guide](https://www.anchor-lang.com/docs/installation))
- **ngrok** (for mobile wallet testing)

## Getting Started

### 1. Start the Solana test validator

```bash
solana-test-validator --ledger test-ledger/
```

This starts a local Solana node at `http://127.0.0.1:8899`.

### 2. Build and deploy the smart contract

```bash
cd traza
anchor build
anchor deploy
```

### 3. Run the setup script

```bash
cd traza
npm run setup
```

This initializes the program config, creates test keypairs, registers and validates roles, and creates a sample token.

### 4. Start the frontend

```bash
cd web
npm install
npm run dev
```

The app runs at `http://localhost:3000`.

### 5. Expose localhost with ngrok (for mobile wallet testing)

The Solana wallet adapters on mobile (Phantom, Solflare) need a public URL to connect. Use ngrok to tunnel the frontend:

```bash
ngrok http 3000
```

Use the generated `https://xxxx.ngrok-free.app` URL on your phone to test with a mobile wallet.

> **Note:** Update `RPC_ENDPOINT` in `web/lib/solana/constants.ts` if you also need to expose the validator RPC (e.g., `ngrok http 8899` in another terminal).

## Key Configuration

| File                            | Purpose                          |
| ------------------------------- | -------------------------------- |
| `web/lib/solana/constants.ts`   | Program ID, cluster, RPC URL     |
| `traza/Anchor.toml`             | Anchor config (cluster, wallet)  |
| `traza/rust-toolchain.toml`     | Rust version pinning             |

**Program ID:** `CmEQhrBuMMbcNZb2koJuvQcBdYbsF6oczgzgZmLbvCVt`

## Testing

### Smart contract tests

```bash
cd traza
anchor test
```

Runs the full flow: initialize → register roles → validate → create tokens → transfer → certificates.

### Frontend lint

```bash
cd web
npm run lint
```

## Roles

| Role       | Permissions                                               |
| ---------- | --------------------------------------------------------- |
| Authority  | Initialize program, validate/reject role requests         |
| Producer   | Create trace tokens (olive batches)                       |
| Factory    | Accept from producer, record processes, issue certificates, create new tokens |
| Retailer   | Accept from factory, transfer to consumers                |
| Consumer   | Accept from retailer, view full traceability              |

## Flow

1. Authority initializes the program and validates user roles.
2. Producer creates a trace token representing an olive batch (variety, quantity, origin).
3. Producer initiates a transfer to Factory.
4. Factory accepts the transfer, records processing steps, and issues quality certificates.
5. Factory creates a new token (processed product) and transfers to Retailer.
6. Retailer accepts and transfers to Consumer.
7. Consumer can view the full traceability chain of the product.
