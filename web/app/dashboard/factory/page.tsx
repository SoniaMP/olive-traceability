"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useWallet } from "@solana/wallet-adapter-react";
import { useRole } from "@/lib/hooks/useRole";
import { useTokenBalances } from "@/lib/hooks/useTokenBalances";
import { Loader2, Link2, Factory, Mail, ClipboardList, Award, Settings, Package } from "lucide-react";

export default function FactoryDashboard() {
  const router = useRouter();
  const { publicKey } = useWallet();
  const { role, loading: roleLoading } = useRole();
  const { balances, loading: balancesLoading } = useTokenBalances(publicKey!);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (!roleLoading && role && role !== "factory") {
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
          <p className="text-sm text-olive-400">Connect your wallet</p>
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
              <Factory className="h-6 w-6 text-olive-600" />
            </div>
            <div>
              <h1 className="text-2xl font-semibold text-olive-800">Factory Dashboard</h1>
              <p className="text-sm text-olive-500">
                Receive raw materials, register industrial processes, issue certificates and distribute the final product.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-10">
          <h2 className="text-lg font-semibold text-olive-800 mb-4">Summary</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white border border-cream-200 rounded-xl shadow-sm p-4 card-hover">
              <p className="text-xs text-olive-400 mb-1">Products</p>
              <p className="text-2xl font-semibold text-olive-800">{balances.length}</p>
              <p className="text-xs text-olive-400 mt-1">Processed tokens</p>
            </div>
            <div className="bg-white border border-cream-200 rounded-xl shadow-sm p-4 card-hover">
              <p className="text-xs text-olive-400 mb-1">Capacity</p>
              <p className="text-2xl font-semibold text-olive-800">&infin;</p>
              <p className="text-xs text-olive-400 mt-1">Unlimited processing</p>
            </div>
            <div className="bg-white border border-cream-200 rounded-xl shadow-sm p-4 card-hover">
              <p className="text-xs text-olive-400 mb-1">Status</p>
              <p className="text-2xl font-semibold text-olive-800">&#10003;</p>
              <p className="text-xs text-olive-400 mt-1">Connected and verified</p>
            </div>
          </div>
        </div>

        <div className="mb-10">
          <h2 className="text-lg font-semibold text-olive-800 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <button
              onClick={() => router.push("/dashboard/factory/transfers")}
              className="bg-white border border-cream-200 rounded-xl shadow-sm p-5 card-hover text-left w-full group"
            >
              <Mail className="h-7 w-7 text-olive-500 mb-2 group-hover:scale-105 transition" />
              <h3 className="text-base font-semibold text-olive-800 mb-1">Receive Raw Materials</h3>
              <p className="text-olive-500 text-sm mb-2">Accept olive batches from the producer.</p>
              <p className="text-xs font-medium text-olive-600">View Transfers &rarr;</p>
            </button>

            <button
              onClick={() => router.push("/dashboard/factory/processes")}
              className="bg-white border border-cream-200 rounded-xl shadow-sm p-5 card-hover text-left w-full group"
            >
              <ClipboardList className="h-7 w-7 text-olive-500 mb-2 group-hover:scale-105 transition" />
              <h3 className="text-base font-semibold text-olive-800 mb-1">Register Processes</h3>
              <p className="text-olive-500 text-sm mb-2">Reception, sorting, washing, curing, packaging...</p>
              <p className="text-xs font-medium text-olive-600">Go to Processes &rarr;</p>
            </button>

            <button
              onClick={() => router.push("/dashboard/factory/certificates")}
              className="bg-white border border-cream-200 rounded-xl shadow-sm p-5 card-hover text-left w-full group"
            >
              <Award className="h-7 w-7 text-olive-500 mb-2 group-hover:scale-105 transition" />
              <h3 className="text-base font-semibold text-olive-800 mb-1">Certificates</h3>
              <p className="text-olive-500 text-sm mb-2">Issue certificates: Organic, PDO, ISO, Quality.</p>
              <p className="text-xs font-medium text-olive-600">Go to Certificates &rarr;</p>
            </button>

            <button
              onClick={() => router.push("/dashboard/factory/create-token")}
              className="bg-white border border-cream-200 rounded-xl shadow-sm p-5 card-hover text-left w-full group"
            >
              <Settings className="h-7 w-7 text-olive-500 mb-2 group-hover:scale-105 transition" />
              <h3 className="text-base font-semibold text-olive-800 mb-1">Create Final Product</h3>
              <p className="text-olive-500 text-sm mb-2">Create a new packaged product token.</p>
              <p className="text-xs font-medium text-olive-600">Create Product &rarr;</p>
            </button>

            <button
              onClick={() => router.push("/dashboard/factory/my-tokens")}
              className="bg-white border border-cream-200 rounded-xl shadow-sm p-5 card-hover text-left w-full group"
            >
              <Package className="h-7 w-7 text-olive-500 mb-2 group-hover:scale-105 transition" />
              <h3 className="text-base font-semibold text-olive-800 mb-1">My Inventory</h3>
              <p className="text-olive-500 text-sm mb-2">View all your processed products.</p>
              <p className="text-xs font-medium text-olive-600">View Inventory ({balances.length}) &rarr;</p>
            </button>
          </div>
        </div>

        <div className="bg-gradient-to-br from-olive-50 to-cream-50 border border-olive-100 rounded-xl p-8">
          <h2 className="text-lg font-semibold text-olive-800 mb-4">Workflow</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div>
              <div className="bg-olive-200 text-olive-800 w-8 h-8 rounded-full flex items-center justify-center font-semibold text-sm mb-2">1</div>
              <h3 className="text-sm font-semibold text-olive-800 mb-1">Receive</h3>
              <p className="text-olive-500 text-xs">Accept olive batches from the producer.</p>
            </div>
            <div>
              <div className="bg-olive-200 text-olive-800 w-8 h-8 rounded-full flex items-center justify-center font-semibold text-sm mb-2">2</div>
              <h3 className="text-sm font-semibold text-olive-800 mb-1">Process</h3>
              <p className="text-olive-500 text-xs">Register each stage of the industrial process.</p>
            </div>
            <div>
              <div className="bg-olive-200 text-olive-800 w-8 h-8 rounded-full flex items-center justify-center font-semibold text-sm mb-2">3</div>
              <h3 className="text-sm font-semibold text-olive-800 mb-1">Certify</h3>
              <p className="text-olive-500 text-xs">Issue quality and origin certificates.</p>
            </div>
            <div>
              <div className="bg-olive-200 text-olive-800 w-8 h-8 rounded-full flex items-center justify-center font-semibold text-sm mb-2">4</div>
              <h3 className="text-sm font-semibold text-olive-800 mb-1">Distribute</h3>
              <p className="text-olive-500 text-xs">Send the final product to the retailer.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
