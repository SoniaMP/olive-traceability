"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useWallet } from "@solana/wallet-adapter-react";
import { useProgram } from "@/lib/context/ProgramProvider";
import { useTokenBalances, TokenBalance } from "@/lib/hooks/useTokenBalances";
import { TokenBalanceCard } from "@/components/token/TokenBalanceCard";
import { Loader2, Package, Leaf } from "lucide-react";

interface TokenInfo {
  balance: TokenBalance;
  metadata: string;
  totalSupply: bigint;
}

export default function MyTokensPage() {
  const router = useRouter();
  const { publicKey } = useWallet();
  const { program } = useProgram();
  const { balances, loading, error } = useTokenBalances(publicKey!);
  const [tokensInfo, setTokensInfo] = useState<TokenInfo[]>([]);
  const [enriching, setEnriching] = useState(false);

  useEffect(() => {
    const enrichBalances = async () => {
      if (!program || !program.account || balances.length === 0) {
        setTokensInfo([]);
        return;
      }

      setEnriching(true);
      try {
        const enriched = await Promise.all(
          balances.map(async (balance) => {
            try {
              const tokenAccounts = await (program.account as any).traceToken.all([
                { memcmp: { offset: 8, bytes: balance.tokenMint.toBase58() } },
              ]);

              if (tokenAccounts.length === 0) {
                return { balance, metadata: balance.tokenMint.toString(), totalSupply: balance.balance };
              }

              const traceToken = await (program.account as any).traceToken.fetch(tokenAccounts[0].publicKey);
              return {
                balance,
                metadata: traceToken.metadata || balance.tokenMint.toString(),
                totalSupply: BigInt(traceToken.totalSupply.toString()),
              };
            } catch {
              return { balance, metadata: balance.tokenMint.toString(), totalSupply: balance.balance };
            }
          })
        );
        setTokensInfo(enriched);
      } catch {
        setTokensInfo(balances.map((balance) => ({ balance, metadata: balance.tokenMint.toString(), totalSupply: balance.balance })));
      } finally {
        setEnriching(false);
      }
    };

    enrichBalances();
  }, [program, balances]);

  const handleTransfer = (balance: TokenBalance) => {
    router.push(`/dashboard/producer/transfers?tokenMint=${balance.tokenMint.toString()}`);
  };

  const isLoading = loading || enriching;

  return (
    <div>
      <div className="bg-olive-50 border-b border-cream-200 py-8 px-4 mb-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between">
            <div>
              <Package className="h-7 w-7 mb-3 text-olive-500" />
              <h1 className="text-xl font-semibold mb-2">My Tokens</h1>
              <p className="text-olive-500">Manage all your created product tokens</p>
            </div>
            <button
              onClick={() => router.push("/dashboard/producer/create-token")}
              className="bg-white text-olive-800 font-medium py-3 px-6 rounded-lg hover:border-olive-300 transition flex items-center gap-2 whitespace-nowrap"
            >
              <span className="text-2xl">+</span> Create Token
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 pb-8">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-800 px-6 py-4 rounded-lg mb-8 font-semibold">
            Error: {error}
          </div>
        )}

        {isLoading ? (
          <div className="text-center py-10">
            <Loader2 className="h-8 w-8 text-olive-600 animate-spin mx-auto mb-4" />
            <p className="text-lg text-olive-500">Loading your tokens...</p>
          </div>
        ) : tokensInfo.length === 0 ? (
          <div className="bg-white border border-cream-200 rounded-lg p-10 text-center">
            <Leaf className="h-8 w-8 text-olive-400 mx-auto mb-6" />
            <h3 className="text-lg font-semibold text-olive-800 mb-3">No Products Yet</h3>
            <p className="text-olive-600 font-medium mb-8 max-w-md mx-auto">
              You haven&apos;t created any product tokens yet. Start by creating your first token and begin your supply chain journey.
            </p>
            <button
              onClick={() => router.push("/dashboard/producer/create-token")}
              className="bg-olive-600 hover:bg-olive-700 text-white font-medium py-4 px-8 rounded-lg transition inline-block"
            >
              Create Your First Token
            </button>
          </div>
        ) : (
          <div>
            <div className="mb-8">
              <p className="text-lg font-semibold text-olive-500">
                You have <span className="font-semibold text-olive-800 text-2xl">{tokensInfo.length}</span> token{tokensInfo.length !== 1 ? "s" : ""} created
              </p>
            </div>
            <div className="grid gap-6 grid-cols-1 lg:grid-cols-2 xl:grid-cols-3">
              {tokensInfo.map((info) => (
                <TokenBalanceCard
                  key={info.balance.tokenMint.toString()}
                  balance={info.balance}
                  totalSupply={info.totalSupply}
                  metadata={info.metadata}
                  onTransfer={handleTransfer}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
