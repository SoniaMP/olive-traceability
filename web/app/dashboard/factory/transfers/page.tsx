"use client";

import { useState, useEffect } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { useProgram } from "@/lib/context/ProgramProvider";
import { useTokenBalances } from "@/lib/hooks/useTokenBalances";
import { useTransfers } from "@/lib/hooks/useTransfers";
import { acceptTransfer } from "@/lib/solana/instructions";
import { TransferForm } from "@/components/transfer/TransferForm";
import { AvailableTokensSummary } from "@/components/transfer/AvailableTokensSummary";
import { useValidatedRoles } from "@/lib/hooks/useValidatedRoles";
import { formatAddress, formatAmount, formatRole } from "@/lib/utils/format";
import { formatDistance } from "date-fns";

export default function FactoryTransfersPage() {
  const { publicKey } = useWallet();
  const { program } = useProgram();
  const { balances, refetch: refetchBalances } = useTokenBalances(publicKey!);
  const { sentTransfers, receivedTransfers, refetch: refetchTransfers } = useTransfers(publicKey!);

  const { validatedRoles } = useValidatedRoles();
  const [activeTab, setActiveTab] = useState<"sent" | "received">("sent");
  const [acceptingTransfer, setAcceptingTransfer] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tokens, setTokens] = useState<any[]>([]);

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
                creator: publicKey!, creatorRole: "factory",
                processCount: traceToken?.processCount ?? 0,
                certificateCount: traceToken?.certificateCount ?? 0,
                status: "created", sourceTokens: [],
                createdAt: balance.lastUpdated, pda: balance.pda,
              };
            } catch {
              return {
                mint: balance.tokenMint, totalSupply: balance.balance,
                metadata: balance.tokenMint.toString(), creator: publicKey!,
                creatorRole: "factory", processCount: 0, certificateCount: 0,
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

  const [transferMetadata, setTransferMetadata] = useState<Map<string, string>>(new Map());

  useEffect(() => {
    const fetchTransferMetadata = async () => {
      if (!program) return;
      const allTransfers = [...sentTransfers, ...receivedTransfers];
      const knownMints = new Set(tokens.map((t: any) => t.mint.toString()));
      const unknownMints = [...new Set(
        allTransfers
          .map((t) => t.tokenMint.toString())
          .filter((m) => !knownMints.has(m)),
      )];
      if (unknownMints.length === 0) return;
      const entries: [string, string][] = [];
      for (const mint of unknownMints) {
        try {
          const accounts = await (program.account as any).traceToken.all([
            { memcmp: { offset: 8, bytes: mint } },
          ]);
          if (accounts.length > 0) {
            entries.push([mint, accounts[0].account.metadata]);
          }
        } catch { /* skip */ }
      }
      setTransferMetadata(new Map(entries));
    };
    fetchTransferMetadata();
  }, [program, sentTransfers, receivedTransfers, tokens]);

  const getTokenLabel = (mint: string) => {
    const fromTokens = tokens.find((t: any) => t.mint.toString() === mint);
    if (fromTokens) return fromTokens.metadata;
    return transferMetadata.get(mint) || formatAddress(mint);
  };

  const rolesByWallet = new Map(
    validatedRoles.map((r) => [r.walletFull, r.role])
  );

  const renderWallet = (address: string) => {
    const role = rolesByWallet.get(address);
    return (
      <span className="inline-flex items-center gap-1.5">
        {role && <span className="font-medium text-olive-700">{formatRole(role)}</span>}
        <span className="bg-cream-100 text-olive-500 px-1.5 py-0.5 rounded-full text-[10px] font-mono">
          {formatAddress(address)}
        </span>
      </span>
    );
  };

  return (
    <div>
      <h1 className="text-lg font-semibold text-olive-800 mb-8">Transfers</h1>

      <div className="grid gap-8 lg:grid-cols-2">
        <div>
          <h2 className="text-xl font-semibold text-olive-800 mb-4">Initiate Transfer</h2>
          <AvailableTokensSummary tokens={tokens.map((t: any) => ({ mint: t.mint.toString(), metadata: t.metadata, balance: t.totalSupply }))} />
          {program && publicKey ? (
            <TransferForm program={program} from={publicKey} tokens={tokens} senderRole="factory" onSuccess={() => { refetchTransfers(); }} />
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
            {(activeTab === "sent" ? sentTransfers : receivedTransfers).length === 0 ? (
              <div className="bg-cream-50 border border-cream-200 rounded-lg p-5 text-center">
                <p className="text-olive-500">No {activeTab} transfers</p>
              </div>
            ) : (
              (activeTab === "sent" ? sentTransfers : receivedTransfers).map((transfer) => (
                <div key={transfer.pda.toString()} className="bg-white border border-cream-200 rounded-lg p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="font-semibold text-olive-800">{getTokenLabel(transfer.tokenMint.toString())}</p>
                      <p className="text-sm text-olive-500">Amount: {formatAmount(transfer.amount)}</p>
                    </div>
                    <span className="text-xs text-olive-400">
                      {formatDistance(new Date(transfer.initiatedAt * 1000), new Date(), { addSuffix: true })}
                    </span>
                  </div>
                  <div className="text-xs text-olive-400 space-y-1.5">
                    <p>From: {renderWallet(transfer.from.toString())}</p>
                    <p>To: {renderWallet(transfer.to.toString())}</p>
                  </div>
                  {activeTab === "received" && (
                    <button
                      onClick={() => handleAcceptTransfer(transfer.tokenMint.toString(), transfer.from.toString())}
                      disabled={acceptingTransfer !== null}
                      className="mt-3 w-full bg-olive-600 hover:bg-olive-700 disabled:bg-gray-400 text-white font-semibold py-2 rounded-lg transition text-sm"
                    >
                      {acceptingTransfer === transfer.tokenMint.toString() ? "Accepting..." : "Accept Transfer"}
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
