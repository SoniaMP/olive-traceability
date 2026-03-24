"use client";

import { useState, useEffect } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { useProgram } from "@/lib/context/ProgramProvider";
import { useTransfers } from "@/lib/hooks/useTransfers";
import { acceptTransfer } from "@/lib/solana/instructions";
import { useTokenBalances } from "@/lib/hooks/useTokenBalances";
import { useValidatedRoles } from "@/lib/hooks/useValidatedRoles";
import { AvailableTokensSummary } from "@/components/transfer/AvailableTokensSummary";
import { formatAddress, formatAmount, formatRole } from "@/lib/utils/format";
import { formatDistance } from "date-fns";

export default function ConsumerTransfersPage() {
  const { publicKey } = useWallet();
  const { program } = useProgram();
  const { balances } = useTokenBalances(publicKey!);
  const { receivedTransfers, refetch } = useTransfers(publicKey!);

  const [acceptingTransfer, setAcceptingTransfer] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [metadataByMint, setMetadataByMint] = useState<Map<string, string>>(new Map());

  useEffect(() => {
    const fetchMetadata = async () => {
      if (!program) return;
      const transferMints = receivedTransfers.map((t) => t.tokenMint.toString());
      const balanceMints = balances.map((b) => b.tokenMint.toString());
      const mints = [...new Set([...transferMints, ...balanceMints])];
      if (mints.length === 0) return;
      const entries: [string, string][] = [];
      for (const mint of mints) {
        try {
          const accounts = await (program.account as any).traceToken.all([
            { memcmp: { offset: 8, bytes: mint } },
          ]);
          if (accounts.length > 0) {
            entries.push([mint, accounts[0].account.metadata]);
          }
        } catch { /* skip */ }
      }
      setMetadataByMint(new Map(entries));
    };
    fetchMetadata();
  }, [program, receivedTransfers, balances]);

  const getTokenLabel = (mint: string) =>
    metadataByMint.get(mint) || formatAddress(mint);

  const { validatedRoles } = useValidatedRoles();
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

  const handleAcceptTransfer = async (tokenMint: string, sender: string) => {
    if (!program || !publicKey) return;
    setAcceptingTransfer(tokenMint);
    setError(null);
    try {
      const { PublicKey } = require("@solana/web3.js");
      await acceptTransfer(program, publicKey, new PublicKey(tokenMint), new PublicKey(sender));
      await refetch();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to accept transfer");
    } finally {
      setAcceptingTransfer(null);
    }
  };

  return (
    <div>
      <h1 className="text-lg font-semibold text-olive-800 mb-8">Incoming Transfers</h1>

      <div className="mb-6">
        <AvailableTokensSummary tokens={balances.map((b) => ({
          mint: b.tokenMint.toString(),
          metadata: metadataByMint.get(b.tokenMint.toString()) || b.tokenMint.toString(),
          balance: b.balance,
        }))} />
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg mb-4">{error}</div>
      )}

      {receivedTransfers.length === 0 ? (
        <div className="bg-cream-50 border border-cream-200 rounded-lg p-5 text-center">
          <p className="text-olive-500">No incoming transfers</p>
        </div>
      ) : (
        <div className="space-y-4">
          {receivedTransfers.map((transfer) => (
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
              <button
                onClick={() => handleAcceptTransfer(transfer.tokenMint.toString(), transfer.from.toString())}
                disabled={acceptingTransfer !== null}
                className="mt-3 w-full bg-olive-600 hover:bg-olive-700 disabled:bg-gray-400 text-white font-semibold py-2 rounded-lg transition text-sm"
              >
                {acceptingTransfer === transfer.tokenMint.toString() ? "Accepting..." : "Accept Transfer"}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
