"use client";

import { Suspense, useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { useWallet } from "@solana/wallet-adapter-react";
import { useProgram } from "@/lib/context/ProgramProvider";
import { useTokenBalances } from "@/lib/hooks/useTokenBalances";
import { useTransfers } from "@/lib/hooks/useTransfers";
import { useTransferDetails } from "@/lib/hooks/useTransferDetails";
import { acceptTransfer } from "@/lib/solana/instructions";
import { TransferForm } from "@/components/transfer/TransferForm";
import { AvailableTokensSummary } from "@/components/transfer/AvailableTokensSummary";
import { TransferCard } from "@/components/transfer/TransferCard";
import { useValidatedRoles } from "@/lib/hooks/useValidatedRoles";
import { formatAddress, formatAmount } from "@/lib/utils/format";

export default function RetailerTransfersPage() {
  return (
    <Suspense>
      <RetailerTransfersContent />
    </Suspense>
  );
}

function RetailerTransfersContent() {
  const searchParams = useSearchParams();
  const initialTokenMint = searchParams.get("tokenMint") ?? undefined;
  const { publicKey } = useWallet();
  const { program } = useProgram();
  const { balances, refetch: refetchBalances } = useTokenBalances(publicKey!);
  const { sentTransfers, receivedTransfers, refetch: refetchTransfers } = useTransfers(publicKey!);
  const { validatedRoles } = useValidatedRoles();
  const [activeTab, setActiveTab] = useState<"sent" | "received">("sent");
  const [acceptingTransfer, setAcceptingTransfer] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tokens, setTokens] = useState<any[]>([]);

  const allTransfers = [...sentTransfers, ...receivedTransfers];
  const transferDetails = useTransferDetails(allTransfers);

  const handleAcceptTransfer = async (tokenMint: string, sender: string) => {
    if (!program || !publicKey) return;
    setAcceptingTransfer(tokenMint);
    setError(null);
    try {
      const { PublicKey } = require("@solana/web3.js");
      await acceptTransfer(program, publicKey, new PublicKey(tokenMint), new PublicKey(sender));
      await refetchTransfers();
      await refetchBalances();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to accept transfer");
    } finally {
      setAcceptingTransfer(null);
    }
  };

  useEffect(() => {
    const enrichTokens = async () => {
      if (!program || !program.account || balances.length === 0) { setTokens([]); return; }
      try {
        const enriched = await Promise.all(
          balances.map(async (balance) => {
            try {
              const tokenAccounts = await (program.account as any).traceToken.all([
                { memcmp: { offset: 8, bytes: balance.tokenMint.toBase58() } },
              ]);
              const traceToken = tokenAccounts.length > 0
                ? await (program.account as any).traceToken.fetch(tokenAccounts[0].publicKey) : null;
              return {
                mint: balance.tokenMint, totalSupply: balance.balance,
                metadata: traceToken?.metadata || balance.tokenMint.toString(),
                creator: publicKey!, creatorRole: "retailer", processCount: 0,
                certificateCount: 0, status: "created", sourceTokens: [],
                createdAt: balance.lastUpdated, pda: balance.pda,
              };
            } catch {
              return {
                mint: balance.tokenMint, totalSupply: balance.balance,
                metadata: balance.tokenMint.toString(), creator: publicKey!,
                creatorRole: "retailer", processCount: 0, certificateCount: 0,
                status: "created", sourceTokens: [], createdAt: balance.lastUpdated, pda: balance.pda,
              };
            }
          })
        );
        setTokens(enriched);
      } catch { setTokens([]); }
    };
    enrichTokens();
  }, [program, balances, publicKey]);

  const getTokenLabel = (mint: string) => {
    const fromTokens = tokens.find((t: any) => t.mint.toString() === mint);
    if (fromTokens) return fromTokens.metadata;
    return transferDetails.get(mint)?.metadata || formatAddress(mint);
  };

  const rolesByWallet = new Map(
    validatedRoles.map((r) => [r.walletFull, r.role])
  );

  const activeTransfers = activeTab === "sent" ? sentTransfers : receivedTransfers;

  return (
    <div>
      <h1 className="text-lg font-semibold text-olive-800 mb-8">Transfers</h1>

      <div className="grid gap-8 lg:grid-cols-2">
        <div>
          <h2 className="text-xl font-semibold text-olive-800 mb-4">Transfer to Consumer</h2>
          <AvailableTokensSummary tokens={tokens.map((t: any) => ({ mint: t.mint.toString(), metadata: t.metadata, balance: t.totalSupply }))} />
          {program && publicKey ? (
            <TransferForm program={program} from={publicKey} tokens={tokens} initialTokenMint={initialTokenMint} onSuccess={() => { refetchTransfers(); }} />
          ) : (
            <div className="text-olive-500">Connect wallet to transfer tokens</div>
          )}
        </div>

        <div>
          <div className="flex gap-2 mb-4 border-b border-cream-200">
            <button onClick={() => setActiveTab("sent")}
              className={`px-4 py-3 text-base font-medium ${activeTab === "sent" ? "border-b-2 border-olive-500 text-olive-800" : "text-olive-400"}`}>
              Sent ({sentTransfers.length})
            </button>
            <button onClick={() => setActiveTab("received")}
              className={`px-4 py-3 text-base font-medium ${activeTab === "received" ? "border-b-2 border-olive-500 text-olive-800" : "text-olive-400"}`}>
              Received ({receivedTransfers.length})
            </button>
          </div>

          {error && <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg mb-4">{error}</div>}

          <div className="space-y-4">
            {activeTransfers.length === 0 ? (
              <div className="bg-cream-50 border border-cream-200 rounded-lg p-5 text-center">
                <p className="text-olive-500">No {activeTab} transfers</p>
              </div>
            ) : (
              activeTransfers.map((transfer) => {
                const mint = transfer.tokenMint.toString();
                const detail = transferDetails.get(mint);
                return (
                  <TransferCard
                    key={transfer.pda.toString()}
                    tokenLabel={getTokenLabel(mint)}
                    amount={transfer.amount}
                    initiatedAt={transfer.initiatedAt}
                    fromAddress={transfer.from.toString()}
                    toAddress={transfer.to.toString()}
                    rolesByWallet={rolesByWallet}
                    isReceived={activeTab === "received"}
                    isAccepting={acceptingTransfer === mint}
                    onAccept={() => handleAcceptTransfer(mint, transfer.from.toString())}
                    producerAddress={detail?.producerAddress}
                    certificates={detail?.certificates}
                  />
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
