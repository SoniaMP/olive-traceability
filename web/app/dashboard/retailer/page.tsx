"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useWallet } from "@solana/wallet-adapter-react";
import { useRole } from "@/lib/hooks/useRole";
import { useTokenBalances } from "@/lib/hooks/useTokenBalances";
import { Loader2, Link2, Store, Package, Mail, Search, BookOpen } from "lucide-react";

export default function RetailerDashboard() {
  const router = useRouter();
  const { publicKey } = useWallet();
  const { role, loading: roleLoading } = useRole();
  const { balances, loading: balancesLoading } = useTokenBalances(publicKey!);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (!roleLoading && role && role !== "retailer") {
      router.push("/dashboard");
    }
  }, [role, roleLoading, router]);

  if (!isClient || roleLoading || balancesLoading) {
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
      <div className="bg-gradient-to-br from-olive-50 to-cream-100 border-b border-cream-200 py-8 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-3">
            <div className="bg-olive-100 rounded-xl p-2.5">
              <Store className="h-6 w-6 text-olive-600" />
            </div>
            <div>
              <h1 className="text-2xl font-semibold text-olive-800">Retailer Dashboard</h1>
              <p className="text-sm text-olive-500">
                Receive products from factories and distribute to consumers.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-10">
          <h2 className="text-lg font-semibold text-olive-800 mb-4">Quick Stats</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white border border-cream-200 rounded-xl shadow-sm p-4 card-hover">
              <p className="text-xs text-olive-400 mb-1">Products in Stock</p>
              <p className="text-2xl font-semibold text-olive-800">{balances.length}</p>
              <p className="text-xs text-olive-400 mt-1">Ready for sale</p>
            </div>
            <div className="bg-white border border-cream-200 rounded-xl shadow-sm p-4 card-hover">
              <p className="text-xs text-olive-400 mb-1">Distribution Reach</p>
              <p className="text-2xl font-semibold text-olive-800">&infin;</p>
              <p className="text-xs text-olive-400 mt-1">Unlimited consumers</p>
            </div>
            <div className="bg-white border border-cream-200 rounded-xl shadow-sm p-4 card-hover">
              <p className="text-xs text-olive-400 mb-1">Network Status</p>
              <p className="text-2xl font-semibold text-olive-800">&#10003;</p>
              <p className="text-xs text-olive-400 mt-1">Connected and verified</p>
            </div>
          </div>
        </div>

        <div className="mb-10">
          <h2 className="text-lg font-semibold text-olive-800 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button
              onClick={() => router.push("/dashboard/retailer/my-tokens")}
              className="bg-white border border-cream-200 rounded-xl shadow-sm p-5 card-hover text-left w-full group"
            >
              <Package className="h-7 w-7 text-olive-500 mb-2 group-hover:scale-105 transition" />
              <h3 className="text-base font-semibold text-olive-800 mb-1">My Inventory</h3>
              <p className="text-olive-500 text-sm mb-2">View all products you have in stock from factories.</p>
              <p className="text-xs font-medium text-olive-600">View Products ({balances.length}) &rarr;</p>
            </button>

            <button
              onClick={() => router.push("/dashboard/retailer/transfers")}
              className="bg-white border border-cream-200 rounded-xl shadow-sm p-5 card-hover text-left w-full group"
            >
              <Mail className="h-7 w-7 text-olive-500 mb-2 group-hover:scale-105 transition" />
              <h3 className="text-base font-semibold text-olive-800 mb-1">Receive Shipments</h3>
              <p className="text-olive-500 text-sm mb-2">Accept incoming product shipments from factories.</p>
              <p className="text-xs font-medium text-olive-600">View Transfers &rarr;</p>
            </button>

            <button
              onClick={() => router.push("/dashboard/retailer/my-tokens")}
              className="bg-white border border-cream-200 rounded-xl shadow-sm p-5 card-hover text-left w-full group"
            >
              <Search className="h-7 w-7 text-olive-500 mb-2 group-hover:scale-105 transition" />
              <h3 className="text-base font-semibold text-olive-800 mb-1">Verify Authenticity</h3>
              <p className="text-olive-500 text-sm mb-2">Check product history and verify origin of all items.</p>
              <p className="text-xs font-medium text-olive-600">Verify Products &rarr;</p>
            </button>

            <button
              onClick={() => router.push("/")}
              className="bg-white border border-cream-200 rounded-xl shadow-sm p-5 card-hover text-left w-full group"
            >
              <BookOpen className="h-7 w-7 text-olive-500 mb-2 group-hover:scale-105 transition" />
              <h3 className="text-base font-semibold text-olive-800 mb-1">Learn More</h3>
              <p className="text-olive-500 text-sm mb-2">Understand retail operations and customer service.</p>
              <p className="text-xs font-medium text-olive-600">Read Docs &rarr;</p>
            </button>
          </div>
        </div>

        <div className="bg-gradient-to-br from-olive-50 to-cream-50 border border-olive-100 rounded-xl p-8">
          <h2 className="text-lg font-semibold text-olive-800 mb-4">Getting Started Guide</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <div className="bg-olive-200 text-olive-800 w-8 h-8 rounded-full flex items-center justify-center font-semibold text-sm mb-2">1</div>
              <h3 className="text-sm font-semibold text-olive-800 mb-1">Accept Shipments</h3>
              <p className="text-olive-500 text-xs">Receive product transfers from factories you work with.</p>
            </div>
            <div>
              <div className="bg-olive-200 text-olive-800 w-8 h-8 rounded-full flex items-center justify-center font-semibold text-sm mb-2">2</div>
              <h3 className="text-sm font-semibold text-olive-800 mb-1">Stock Management</h3>
              <p className="text-olive-500 text-xs">Track your inventory and manage product availability in real-time.</p>
            </div>
            <div>
              <div className="bg-olive-200 text-olive-800 w-8 h-8 rounded-full flex items-center justify-center font-semibold text-sm mb-2">3</div>
              <h3 className="text-sm font-semibold text-olive-800 mb-1">Ensure Authenticity</h3>
              <p className="text-olive-500 text-xs">Verify full product history and guarantee authenticity to consumers.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
