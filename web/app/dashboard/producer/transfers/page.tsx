"use client";

import { Suspense, useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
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
import { ArrowLeftRight, Send, Inbox, Mail, Loader2 } from "lucide-react";

export default function TransfersPage() {
  return (
    <Suspense>
      <TransfersPageContent />
    </Suspense>
  );
}

function TransfersPageContent() {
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
  const [enriching, setEnriching] = useState(false);

  const handleAcceptTransfer = async (tokenMint: string, sender: string) => {
    if (!program || !publicKey) return;
    setAcceptingTransfer(tokenMint);
    setError(null);

    try {
      const mint = new (require("@solana/web3.js")).PublicKey(tokenMint);
      const senderPK = new (require("@solana/web3.js")).PublicKey(sender);
      await acceptTransfer(program, publicKey, mint, senderPK);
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
      setEnriching(true);
      try {
        const enriched = await Promise.all(
          balances.map(async (balance) => {
            try {
              const tokenAccounts = await (program.account as any).traceToken.all([
                { memcmp: { offset: 8, bytes: balance.tokenMint.toBase58() } },
              ]);
              const traceToken = tokenAccounts.length > 0
                ? await (program.account as any).traceToken.fetch(tokenAccounts[0].publicKey)
                : null;
              return {
                mint: balance.tokenMint, totalSupply: balance.balance,
                metadata: traceToken?.metadata || balance.tokenMint.toString(),
                creator: publicKey!, creatorRole: "producer", processCount: 0,
                certificateCount: 0, status: "created", sourceTokens: [],
                createdAt: balance.lastUpdated, pda: balance.pda,
              };
            } catch {
              return {
                mint: balance.tokenMint, totalSupply: balance.balance,
                metadata: balance.tokenMint.toString(), creator: publicKey!,
                creatorRole: "producer", processCount: 0, certificateCount: 0,
                status: "created", sourceTokens: [], createdAt: balance.lastUpdated, pda: balance.pda,
              };
            }
          })
        );
        setTokens(enriched);
      } finally { setEnriching(false); }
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
      <div className="border-b border-cream-200 px-4 py-3 mb-8">
        <div className="max-w-7xl mx-auto flex items-center gap-2.5">
          <ArrowLeftRight className="h-5 w-5 text-olive-500" />
          <h1 className="text-base font-semibold text-olive-800">Manage Transfers</h1>
          <span className="text-sm text-olive-400 hidden sm:inline">&middot;</span>
          <p className="text-sm text-olive-400 hidden sm:inline">Initiate and track product token transfers</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 pb-8">
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="bg-white border border-cream-200 rounded-lg p-8">
            <h2 className="text-base font-semibold text-olive-800 mb-6 flex items-center gap-2">
              <Send className="h-5 w-5" /> Send Token
            </h2>
            <AvailableTokensSummary tokens={tokens.map((t: any) => ({ mint: t.mint.toString(), metadata: t.metadata, balance: t.totalSupply }))} />
            {program && publicKey ? (
              <TransferForm program={program} from={publicKey} tokens={tokens} initialTokenMint={initialTokenMint} onSuccess={() => { refetchTransfers(); }} />
            ) : (
              <div className="text-olive-400">Connect wallet to transfer tokens</div>
            )}
          </div>

          <div>
            <h2 className="text-base font-semibold text-olive-800 mb-6 flex items-center gap-2">
              <Inbox className="h-5 w-5" /> Transfer History
            </h2>
            <div className="flex gap-2 mb-6 border-b border-cream-200">
              <button
                onClick={() => setActiveTab("sent")}
                className={`px-6 py-3 text-base font-bold transition flex items-center gap-2 ${
                  activeTab === "sent" ? "border-b-2 border-olive-500 text-olive-800" : "text-olive-400 hover:text-olive-600"
                }`}
              >
                <Send className="h-4 w-4" /> Sent ({sentTransfers.length})
              </button>
              <button
                onClick={() => setActiveTab("received")}
                className={`px-6 py-3 text-base font-bold transition flex items-center gap-2 ${
                  activeTab === "received" ? "border-b-2 border-olive-500 text-olive-800" : "text-olive-400 hover:text-olive-600"
                }`}
              >
                <Inbox className="h-4 w-4" /> Received ({receivedTransfers.length})
              </button>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-800 px-6 py-4 rounded-lg mb-4 font-semibold">{error}</div>
            )}

            <div className="space-y-4">
              {(activeTab === "sent" ? sentTransfers : receivedTransfers).length === 0 ? (
                <div className="bg-white border border-cream-200 rounded-lg p-8 text-center">
                  <Mail className="h-7 w-7 text-olive-300 mx-auto mb-3" />
                  <p className="text-olive-400">No {activeTab} transfers</p>
                </div>
              ) : (
                (activeTab === "sent" ? sentTransfers : receivedTransfers).map((transfer) => (
                  <div key={transfer.pda.toString()} className="bg-white border border-cream-200 rounded-lg p-4 hover:border-olive-300 transition">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <p className="font-semibold text-olive-800 text-sm">{getTokenLabel(transfer.tokenMint.toString())}</p>
                        <p className="text-lg font-semibold text-olive-800 mt-1">{formatAmount(transfer.amount)} units</p>
                      </div>
                      <span className="text-xs text-olive-400 font-semibold bg-cream-100 px-3 py-1 rounded-full">
                        {formatDistance(new Date(transfer.initiatedAt * 1000), new Date(), { addSuffix: true })}
                      </span>
                    </div>
                    <div className="border-t border-cream-200 pt-3 space-y-1.5 text-xs text-olive-400">
                      <p>From: {renderWallet(transfer.from.toString())}</p>
                      <p>To: {renderWallet(transfer.to.toString())}</p>
                    </div>
                    {activeTab === "received" && (
                      <button
                        onClick={() => handleAcceptTransfer(transfer.tokenMint.toString(), transfer.from.toString())}
                        disabled={acceptingTransfer !== null}
                        className="mt-4 w-full bg-olive-600 hover:bg-olive-700 disabled:bg-gray-400 text-white font-medium py-3 rounded-lg transition"
                      >
                        {acceptingTransfer === transfer.tokenMint.toString() ? (
                          <><Loader2 className="inline h-4 w-4 animate-spin mr-1" /> Accepting...</>
                        ) : "Accept Transfer"}
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
