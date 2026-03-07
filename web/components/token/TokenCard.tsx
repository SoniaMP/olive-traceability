"use client";

import { Token } from "@/lib/hooks/useTokens";
import { formatAddress, formatRole, formatAmount } from "@/lib/utils/format";
import { formatDistance } from "date-fns";

interface TokenCardProps {
  token: Token;
  onTransfer?: (token: Token) => void;
}

export function TokenCard({ token, onTransfer }: TokenCardProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "created":
        return "bg-olive-100 text-olive-800";
      case "inTransfer":
        return "bg-gold-100 text-gold-600";
      case "accepted":
        return "bg-cream-200 text-olive-700";
      default:
        return "bg-cream-100 text-olive-700";
    }
  };

  const statusLabel = token.status
    ? token.status.charAt(0).toUpperCase() + token.status.slice(1)
    : "Unknown";

  return (
    <div className="bg-white border border-cream-200 rounded-xl shadow-sm hover:shadow-md transition-shadow duration-200 p-5">
      <div className="flex justify-between items-start mb-3">
        <div>
          <h3 className="text-base font-semibold text-olive-800">{token.metadata}</h3>
          <p className="text-xs text-olive-400">
            Mint: {formatAddress(token.mint.toString())}
          </p>
        </div>
        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(token.status)}`}>
          {statusLabel}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-3">
        <div>
          <p className="text-xs text-olive-400">Creator</p>
          <p className="text-sm text-olive-700">
            {formatAddress(token.creator.toString())}
          </p>
        </div>
        <div>
          <p className="text-xs text-olive-400">Role</p>
          <p className="text-sm text-olive-700">
            {formatRole(token.creatorRole)}
          </p>
        </div>
        <div>
          <p className="text-xs text-olive-400">Total Amount</p>
          <p className="text-sm text-olive-700">
            {formatAmount(token.totalSupply.toString())}
          </p>
        </div>
        <div>
          <p className="text-xs text-olive-400">Processes / Certs</p>
          <p className="text-sm text-olive-700">
            {token.processCount} / {token.certificateCount}
          </p>
        </div>
      </div>

      {token.sourceTokens.length > 0 && (
        <div className="mb-3 p-2.5 bg-cream-50 rounded-md">
          <p className="text-xs text-olive-400 mb-1">Source Tokens ({token.sourceTokens.length})</p>
          <div className="text-xs text-olive-600">
            {token.sourceTokens.map((src) => (
              <div key={src.toString()}>{formatAddress(src.toString())}</div>
            ))}
          </div>
        </div>
      )}

      <div className="text-xs text-olive-400">
        Created {formatDistance(new Date(token.createdAt * 1000), new Date(), { addSuffix: true })}
      </div>

      {onTransfer && (
        <button
          onClick={() => onTransfer(token)}
          className="mt-3 w-full bg-olive-600 hover:bg-olive-700 text-white font-medium py-2 rounded-lg shadow-sm hover:shadow-md transition-all duration-200 text-sm"
        >
          Transfer
        </button>
      )}
    </div>
  );
}
