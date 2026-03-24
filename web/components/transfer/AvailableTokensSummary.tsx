"use client";

import { formatAmount } from "@/lib/utils/format";
import { Package } from "lucide-react";

interface TokenSummaryItem {
  mint: string;
  metadata: string;
  balance: bigint;
}

interface AvailableTokensSummaryProps {
  tokens: TokenSummaryItem[];
}

export function AvailableTokensSummary({ tokens }: AvailableTokensSummaryProps) {
  const activeTokens = tokens.filter((t) => t.balance > BigInt(0));

  if (activeTokens.length === 0) {
    return (
      <div className="bg-cream-50 border border-cream-200 rounded-lg p-4 text-center">
        <p className="text-sm text-olive-400">No tokens available to transfer</p>
      </div>
    );
  }

  return (
    <div className="bg-cream-50 border border-cream-200 rounded-lg p-4">
      <p className="text-xs font-semibold text-olive-500 mb-2 flex items-center gap-1.5">
        <Package className="h-3.5 w-3.5" /> Available to transfer
      </p>
      <div className="space-y-1.5">
        {activeTokens.map((token) => (
          <div key={token.mint} className="flex justify-between items-center text-sm">
            <span className="text-olive-700 truncate mr-2">{token.metadata}</span>
            <span className="font-semibold text-olive-800 whitespace-nowrap">
              {formatAmount(token.balance)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
