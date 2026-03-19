"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useWallet } from "@solana/wallet-adapter-react";
import { useTokenBalances, TokenBalance } from "@/lib/hooks/useTokenBalances";
import { useTokens } from "@/lib/hooks/useTokens";
import { useTokenHolders } from "@/lib/hooks/useTokenHolders";
import { useValidatedRoles } from "@/lib/hooks/useValidatedRoles";
import { TokenBalanceCard } from "@/components/token/TokenBalanceCard";
import { TokenCard } from "@/components/token/TokenCard";
import { Loader2, Package, Leaf } from "lucide-react";

type Tab = "inventory" | "products";

export default function MyTokensPage() {
  const router = useRouter();
  const { publicKey } = useWallet();
  const { balances, loading: balancesLoading } = useTokenBalances(publicKey!);
  const { tokens, loading: tokensLoading } = useTokens(publicKey!);
  const { holders } = useTokenHolders(tokens.map((t) => t.mint));
  const { validatedRoles } = useValidatedRoles();
  const [activeTab, setActiveTab] = useState<Tab>("inventory");

  const rolesByWallet = new Map(
    validatedRoles.map((r) => [r.walletFull, r.role])
  );

  const activeBalances = balances.filter((b) => b.balance > BigInt(0));
  const isLoading = balancesLoading || tokensLoading;

  const handleTransfer = (balance: TokenBalance) => {
    router.push(`/dashboard/producer/transfers?tokenMint=${balance.tokenMint.toString()}`);
  };

  return (
    <div>
      <div className="border-b border-cream-200 px-4 py-3">
        <div className="max-w-7xl mx-auto flex items-center gap-2.5">
          <Package className="h-5 w-5 text-olive-500" />
          <h1 className="text-base font-semibold text-olive-800">My Tokens</h1>
          <span className="text-sm text-olive-400 hidden sm:inline">&middot;</span>
          <p className="text-sm text-olive-400 hidden sm:inline flex-1">
            Manage your tokens and track their journey
          </p>
          <button
            onClick={() => router.push("/dashboard/producer/create-token")}
            className="bg-olive-600 text-white text-sm font-medium py-1.5 px-4 rounded-lg hover:bg-olive-700 transition flex items-center gap-1.5 whitespace-nowrap ml-auto"
          >
            + Create Token
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <TabBar activeTab={activeTab} onTabChange={setActiveTab} counts={{ inventory: activeBalances.length, products: tokens.length }} />

        {isLoading ? (
          <div className="text-center py-10">
            <Loader2 className="h-8 w-8 text-olive-600 animate-spin mx-auto mb-4" />
            <p className="text-lg text-olive-500">Loading your tokens...</p>
          </div>
        ) : activeTab === "inventory" ? (
          <InventoryTab balances={activeBalances} tokens={tokens} onTransfer={handleTransfer} onCreateToken={() => router.push("/dashboard/producer/create-token")} />
        ) : (
          <ProductsTab tokens={tokens} holders={holders} rolesByWallet={rolesByWallet} />
        )}
      </div>
    </div>
  );
}

function TabBar({ activeTab, onTabChange, counts }: { activeTab: Tab; onTabChange: (tab: Tab) => void; counts: { inventory: number; products: number } }) {
  const tabs: { key: Tab; label: string; count: number }[] = [
    { key: "inventory", label: "Inventory", count: counts.inventory },
    { key: "products", label: "All Products", count: counts.products },
  ];

  return (
    <div className="flex gap-1 mb-6 bg-cream-100 p-1 rounded-lg w-fit">
      {tabs.map((tab) => (
        <button
          key={tab.key}
          onClick={() => onTabChange(tab.key)}
          className={`px-4 py-2 rounded-md text-sm font-medium transition ${
            activeTab === tab.key
              ? "bg-white text-olive-800 shadow-sm"
              : "text-olive-500 hover:text-olive-700"
          }`}
        >
          {tab.label} ({tab.count})
        </button>
      ))}
    </div>
  );
}

function InventoryTab({ balances, tokens, onTransfer, onCreateToken }: { balances: TokenBalance[]; tokens: import("@/lib/hooks/useTokens").Token[]; onTransfer: (b: TokenBalance) => void; onCreateToken: () => void }) {
  const tokensByMint = new Map(
    tokens.map((t) => [t.mint.toString(), t])
  );

  if (balances.length === 0) {
    return (
      <div className="bg-white border border-cream-200 rounded-lg p-10 text-center">
        <Leaf className="h-8 w-8 text-olive-400 mx-auto mb-6" />
        <h3 className="text-lg font-semibold text-olive-800 mb-3">No Tokens in Inventory</h3>
        <p className="text-olive-600 font-medium mb-8 max-w-md mx-auto">
          All your tokens have been transferred. Check &quot;All Products&quot; to track their journey.
        </p>
        <button onClick={onCreateToken} className="bg-olive-600 hover:bg-olive-700 text-white font-medium py-4 px-8 rounded-lg transition">
          Create New Token
        </button>
      </div>
    );
  }

  return (
    <div className="grid gap-6 grid-cols-1 lg:grid-cols-2 xl:grid-cols-3">
      {balances.map((balance) => {
        const token = tokensByMint.get(balance.tokenMint.toString());
        return (
          <TokenBalanceCard
            key={balance.tokenMint.toString()}
            balance={balance}
            totalSupply={token?.totalSupply ?? balance.balance}
            metadata={token?.metadata}
            onTransfer={onTransfer}
          />
        );
      })}
    </div>
  );
}

function ProductsTab({ tokens, holders, rolesByWallet }: { tokens: import("@/lib/hooks/useTokens").Token[]; holders: Map<string, import("@/lib/hooks/useTokenHolders").TokenHolder[]>; rolesByWallet: Map<string, string> }) {
  if (tokens.length === 0) {
    return (
      <div className="bg-white border border-cream-200 rounded-lg p-10 text-center">
        <Leaf className="h-8 w-8 text-olive-400 mx-auto mb-6" />
        <h3 className="text-lg font-semibold text-olive-800 mb-3">No Products Yet</h3>
        <p className="text-olive-600 font-medium max-w-md mx-auto">
          You haven&apos;t created any product tokens yet.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-6 grid-cols-1 lg:grid-cols-2 xl:grid-cols-3">
      {tokens.map((token) => (
        <TokenCard key={token.pda.toString()} token={token} currentHolders={holders.get(token.mint.toString())} rolesByWallet={rolesByWallet} />
      ))}
    </div>
  );
}
