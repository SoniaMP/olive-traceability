"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useWallet } from "@solana/wallet-adapter-react";
import { useCachedRole } from "@/lib/context/RoleProvider";
import { useTokenBalances } from "@/lib/hooks/useTokenBalances";
import { useTokens } from "@/lib/hooks/useTokens";
import { GettingStartedGuide } from "@/components/common/GettingStartedGuide";
import {
  Loader2,
  Link2,
  Sprout,
  Package,
  ClipboardList,
  ArrowLeftRight,
  BookOpen,
} from "lucide-react";

const GUIDE_STEPS = [
  { title: "Create Your First Token", description: "Click \"Create Token\" above to initialize your first product token with metadata." },
  { title: "Initiate Transfers", description: "Send your tokens to factories to begin the supply chain journey." },
  { title: "Track Everything", description: "Monitor your tokens throughout the entire supply chain from farm to consumer." },
];

export default function ProducerDashboard() {
  const router = useRouter();
  const { publicKey } = useWallet();
  const { role, loading: roleLoading } = useCachedRole();
  const { balances, loading: balancesLoading } = useTokenBalances(publicKey!);
  const { tokens, loading: tokensLoading } = useTokens(publicKey!);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (!roleLoading && role && role !== "producer") {
      router.push("/dashboard");
    }
  }, [role, roleLoading, router]);

  const activeBalances = balances.filter((b) => b.balance > BigInt(0));
  const transferredCount = tokens.length - activeBalances.length;

  if (!isClient || roleLoading || balancesLoading || tokensLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader2 className="h-8 w-8 text-olive-500 animate-spin mx-auto mb-3" />
          <p className="text-sm text-olive-400">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  if (!publicKey) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Link2 className="h-8 w-8 text-olive-500 mx-auto mb-3" />
          <p className="text-sm text-olive-400">Please connect your wallet</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="border-b border-cream-200 px-4 py-3">
        <div className="max-w-7xl mx-auto flex items-center gap-2.5">
          <Sprout className="h-5 w-5 text-olive-500" />
          <h1 className="text-base font-semibold text-olive-800">Producer Dashboard</h1>
          <span className="text-sm text-olive-400 hidden sm:inline">&middot;</span>
          <p className="text-sm text-olive-400 hidden sm:inline">Create and manage product tokens in the supply chain.</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-10">
          <h2 className="text-lg font-semibold text-olive-800 mb-4">
            Quick Stats
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white border border-cream-200 rounded-xl shadow-sm p-4 card-hover">
              <p className="text-xs text-olive-400 mb-1">In Inventory</p>
              <p className="text-2xl font-semibold text-olive-800">
                {activeBalances.length}
              </p>
              <p className="text-xs text-olive-400 mt-1">
                Tokens you currently hold
              </p>
            </div>
            <div className="bg-white border border-cream-200 rounded-xl shadow-sm p-4 card-hover">
              <p className="text-xs text-olive-400 mb-1">Total Created</p>
              <p className="text-2xl font-semibold text-olive-800">
                {tokens.length}
              </p>
              <p className="text-xs text-olive-400 mt-1">
                All products in the supply chain
              </p>
            </div>
            <div className="bg-white border border-cream-200 rounded-xl shadow-sm p-4 card-hover">
              <p className="text-xs text-olive-400 mb-1">Transferred</p>
              <p className="text-2xl font-semibold text-olive-800">
                {transferredCount > 0 ? transferredCount : 0}
              </p>
              <p className="text-xs text-olive-400 mt-1">
                Products sent downstream
              </p>
            </div>
          </div>
        </div>

        <div className="mb-10">
          <h2 className="text-lg font-semibold text-olive-800 mb-4">
            Quick Actions
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button
              onClick={() => router.push("/dashboard/producer/create-token")}
              className="bg-white border border-cream-200 rounded-xl shadow-sm p-5 card-hover text-left w-full group"
            >
              <Package className="h-7 w-7 text-olive-500 mb-2 group-hover:scale-105 transition" />
              <h3 className="text-base font-semibold text-olive-800 mb-1">
                Create Token
              </h3>
              <p className="text-olive-500 text-sm mb-2">
                Create a new product token and initialize it in the supply
                chain.
              </p>
              <p className="text-xs font-medium text-olive-600">
                Start Creating &rarr;
              </p>
            </button>

            <button
              onClick={() => router.push("/dashboard/producer/my-tokens")}
              className="bg-white border border-cream-200 rounded-xl shadow-sm p-5 card-hover text-left w-full group"
            >
              <ClipboardList className="h-7 w-7 text-olive-500 mb-2 group-hover:scale-105 transition" />
              <h3 className="text-base font-semibold text-olive-800 mb-1">
                My Tokens
              </h3>
              <p className="text-olive-500 text-sm mb-2">
                View all your created tokens and manage transfers.
              </p>
              <p className="text-xs font-medium text-olive-600">
                View Tokens ({activeBalances.length} in inventory, {tokens.length} total) &rarr;
              </p>
            </button>

            <button
              onClick={() => router.push("/dashboard/producer/transfers")}
              className="bg-white border border-cream-200 rounded-xl shadow-sm p-5 card-hover text-left w-full group"
            >
              <ArrowLeftRight className="h-7 w-7 text-olive-500 mb-2 group-hover:scale-105 transition" />
              <h3 className="text-base font-semibold text-olive-800 mb-1">
                Manage Transfers
              </h3>
              <p className="text-olive-500 text-sm mb-2">
                Initiate and track product transfers to factories.
              </p>
              <p className="text-xs font-medium text-olive-600">
                View Transfers &rarr;
              </p>
            </button>

            <button
              onClick={() => router.push("/")}
              className="bg-white border border-cream-200 rounded-xl shadow-sm p-5 card-hover text-left w-full group"
            >
              <BookOpen className="h-7 w-7 text-olive-500 mb-2 group-hover:scale-105 transition" />
              <h3 className="text-base font-semibold text-olive-800 mb-1">
                Learn More
              </h3>
              <p className="text-olive-500 text-sm mb-2">
                Understand the supply chain and how to use all features.
              </p>
              <p className="text-xs font-medium text-olive-600">
                Read Docs &rarr;
              </p>
            </button>
          </div>
        </div>

        <GettingStartedGuide steps={GUIDE_STEPS} />
      </div>
    </div>
  );
}
