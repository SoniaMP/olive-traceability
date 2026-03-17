"use client";

import dynamic from "next/dynamic";
import { useCachedRole } from "@/lib/context/RoleProvider";
import { formatRole } from "@/lib/utils/format";
import { Leaf } from "lucide-react";

const WalletMultiButton = dynamic(
  () =>
    import("@solana/wallet-adapter-react-ui").then(
      (mod) => mod.WalletMultiButton,
    ),
  { ssr: false },
);

export function Header() {
  const { role, hasPendingRequest } = useCachedRole();

  const getRoleColor = (r: unknown) => {
    let roleStr = r;
    if (typeof r === "object" && r) {
      roleStr = Object.keys(r)[0];
    }

    switch (roleStr) {
      case "producer":
        return "bg-olive-100 text-olive-800";
      case "factory":
        return "bg-cream-200 text-olive-800";
      case "retailer":
        return "bg-gold-100 text-gold-600";
      case "consumer":
        return "bg-olive-50 text-olive-700";
      default:
        return "bg-cream-100 text-olive-700";
    }
  };

  return (
    <header className="bg-gradient-to-r from-olive-700 via-olive-600 to-olive-700 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-semibold text-olive-50">
              <Leaf className="inline h-6 w-6 mr-2 text-olive-50" />
              Olive Traceability
            </h1>
          </div>
          {role && (
            <span
              className={`px-3 py-1 rounded-full text-sm font-semibold ${getRoleColor(role)}`}
            >
              {formatRole(role)}
            </span>
          )}
          {hasPendingRequest && (
            <span className="px-3 py-1 rounded-full text-sm font-semibold bg-gold-100 text-gold-600">
              Pending Approval
            </span>
          )}
        </div>
        <WalletMultiButton />
      </div>
    </header>
  );
}
