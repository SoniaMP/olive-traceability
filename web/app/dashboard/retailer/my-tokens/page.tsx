"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useWallet } from "@solana/wallet-adapter-react";
import { useProgram } from "@/lib/context/ProgramProvider";
import { useTokenBalances, TokenBalance } from "@/lib/hooks/useTokenBalances";
import { useProcesses } from "@/lib/hooks/useProcesses";
import { buildLatestProcessMap, CertificateSummary } from "@/lib/utils/tokenTraceability";
import { resolveProducer, collectSupplyChainCertificates } from "@/lib/utils/resolveProducer";
import { TokenBalanceCard } from "@/components/token/TokenBalanceCard";
import { Loader2, ShoppingBag, Package, ArrowLeftRight } from "lucide-react";

interface TokenInfo {
  balance: TokenBalance;
  metadata: string;
  totalSupply: bigint;
  producerAddress?: string;
  certificates: CertificateSummary[];
}

export default function RetailerMyTokensPage() {
  const router = useRouter();
  const { publicKey } = useWallet();
  const { program } = useProgram();
  const { balances, loading, error } = useTokenBalances(publicKey!);
  const { processes } = useProcesses();
  const [tokensInfo, setTokensInfo] = useState<TokenInfo[]>([]);
  const [enriching, setEnriching] = useState(false);

  const latestProcessMap = useMemo(() => buildLatestProcessMap(processes), [processes]);

  useEffect(() => {
    const enrichBalances = async () => {
      if (!program || !program.account || balances.length === 0) { setTokensInfo([]); return; }
      setEnriching(true);
      try {
        const enriched = await Promise.all(
          balances.map(async (balance) => {
            try {
              const tokenAccounts = await (program.account as any).traceToken.all([
                { memcmp: { offset: 8, bytes: balance.tokenMint.toBase58() } },
              ]);
              if (tokenAccounts.length === 0) return { balance, metadata: balance.tokenMint.toString(), totalSupply: balance.balance, certificates: [] };
              const traceToken = await (program.account as any).traceToken.fetch(tokenAccounts[0].publicKey);
              const producerAddress = await resolveProducer(program, tokenAccounts);
              const certificates = await collectSupplyChainCertificates(program, tokenAccounts);
              return {
                balance,
                metadata: traceToken.metadata || balance.tokenMint.toString(),
                totalSupply: BigInt(traceToken.totalSupply.toString()),
                producerAddress,
                certificates,
              };
            } catch { return { balance, metadata: balance.tokenMint.toString(), totalSupply: balance.balance, certificates: [] }; }
          })
        );
        setTokensInfo(enriched);
      } catch {
        setTokensInfo(balances.map((balance) => ({ balance, metadata: balance.tokenMint.toString(), totalSupply: balance.balance, certificates: [] })));
      } finally { setEnriching(false); }
    };
    enrichBalances();
  }, [program, balances]);

  const handleTransfer = (balance: TokenBalance) => {
    router.push(`/dashboard/retailer/transfers?tokenMint=${balance.tokenMint.toString()}`);
  };

  const isLoading = loading || enriching;

  return (
    <div>
      <div className="border-b border-cream-200 px-4 py-3 mb-8">
        <div className="max-w-7xl mx-auto flex items-center gap-2.5">
          <ShoppingBag className="h-5 w-5 text-olive-500" />
          <h1 className="text-base font-semibold text-olive-800">My Inventory</h1>
          <span className="text-sm text-olive-400 hidden sm:inline">&middot;</span>
          <p className="text-sm text-olive-400 hidden sm:inline">Products received from factories, ready to sell</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 pb-8">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-800 px-6 py-4 rounded-lg mb-8 font-semibold">Error: {error}</div>
        )}

        {isLoading ? (
          <div className="text-center py-10">
            <Loader2 className="h-8 w-8 text-olive-600 animate-spin mx-auto mb-4" />
            <p className="text-lg text-olive-500">Loading your inventory...</p>
          </div>
        ) : tokensInfo.length === 0 ? (
          <div className="bg-white border border-cream-200 rounded-lg p-10 text-center">
            <Package className="h-8 w-8 text-olive-400 mx-auto mb-6" />
            <h3 className="text-lg font-semibold text-olive-800 mb-3">No Products Yet</h3>
            <p className="text-olive-600 font-medium mb-8 max-w-md mx-auto">
              You haven&apos;t received any products yet. Check your transfers to accept incoming shipments from factories.
            </p>
            <button
              onClick={() => router.push("/dashboard/retailer/transfers")}
              className="bg-olive-600 hover:bg-olive-700 text-white font-medium py-4 px-8 rounded-lg transition inline-flex items-center gap-2"
            >
              <ArrowLeftRight className="h-4 w-4" /> Check Transfers
            </button>
          </div>
        ) : (
          <div>
            <div className="mb-8">
              <p className="text-lg font-semibold text-olive-500">
                You have <span className="font-semibold text-olive-800 text-2xl">{tokensInfo.length}</span> product{tokensInfo.length !== 1 ? "s" : ""} in stock
              </p>
            </div>
            <div className="grid gap-6 grid-cols-1 lg:grid-cols-2 xl:grid-cols-3">
              {tokensInfo.map((info) => {
                const mintKey = info.balance.tokenMint.toString();
                return (
                  <TokenBalanceCard
                    key={mintKey}
                    balance={info.balance}
                    totalSupply={info.totalSupply}
                    metadata={info.metadata}
                    currentProcess={latestProcessMap.get(mintKey)}
                    certificates={info.certificates}
                    producerAddress={info.producerAddress}
                    onTransfer={handleTransfer}
                  />
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
