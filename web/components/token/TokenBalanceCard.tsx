"use client";

import { TokenBalance } from "@/lib/hooks/useTokenBalances";
import { CertificateSummary } from "@/lib/utils/tokenTraceability";
import { formatAddress, formatAmount, formatRole } from "@/lib/utils/format";

interface TokenBalanceCardProps {
  balance: TokenBalance;
  totalSupply: bigint;
  metadata?: string;
  currentProcess?: string;
  certificates?: CertificateSummary[];
  producerAddress?: string;
  onTransfer?: (balance: TokenBalance) => void;
}

export function TokenBalanceCard({
  balance,
  totalSupply,
  metadata,
  currentProcess,
  certificates,
  producerAddress,
  onTransfer,
}: TokenBalanceCardProps) {
  const percentage =
    totalSupply > BigInt(0) ? (Number(balance.balance) / Number(totalSupply)) * 100 : 0;

  return (
    <div className="bg-white border border-cream-200 rounded-xl shadow-sm hover:shadow-md transition-shadow duration-200 p-5">
      <div className="flex justify-between items-start mb-3">
        <div>
          <h3 className="text-base font-semibold text-olive-800">
            {metadata || formatAddress(balance.tokenMint.toString())}
          </h3>
          <p className="text-xs text-olive-400">
            Mint: {formatAddress(balance.tokenMint.toString())}
          </p>
        </div>
        <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-olive-100 text-olive-700">
          Owner
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-3">
        <div>
          <p className="text-xs text-olive-400">Your Balance</p>
          <p className="text-lg font-semibold text-olive-800">
            {formatAmount(balance.balance)}
          </p>
        </div>
        <div>
          <p className="text-xs text-olive-400">Total Supply</p>
          <p className="text-lg font-semibold text-olive-800">
            {formatAmount(totalSupply)}
          </p>
        </div>
      </div>

      {producerAddress && (
        <div className="flex items-center gap-1.5 mb-3">
          <p className="text-xs text-olive-400">Origin:</p>
          <span className="inline-flex items-center gap-1.5">
            <span className="font-medium text-olive-700 text-xs">{formatRole("producer")}</span>
            <span className="bg-cream-100 text-olive-500 px-1.5 py-0.5 rounded-full text-[10px] font-mono">
              {formatAddress(producerAddress)}
            </span>
          </span>
        </div>
      )}

      {currentProcess && (
        <div className="flex justify-between items-center mb-3">
          <p className="text-xs text-olive-400">Current process</p>
          <p className="text-sm font-medium text-olive-700">{currentProcess}</p>
        </div>
      )}

      {certificates && certificates.length > 0 && (
        <div className="mb-3">
          <p className="text-xs text-olive-400 mb-1.5">Certificates</p>
          <ul className="space-y-1">
            {certificates.map((cert, i) => (
              <CertificateRow key={i} certType={cert.certType} status={cert.status} />
            ))}
          </ul>
        </div>
      )}

      <div className="mb-3">
        <div className="flex justify-between items-center mb-1.5">
          <p className="text-xs text-olive-400">Your Ownership</p>
          <p className="text-xs font-medium text-olive-700">
            {percentage.toFixed(2)}%
          </p>
        </div>
        <div className="w-full bg-cream-200 rounded-full h-1.5">
          <div
            className="bg-olive-500 h-1.5 rounded-full transition-all duration-300"
            style={{ width: `${Math.min(percentage, 100)}%` }}
          />
        </div>
      </div>

      {balance.balance === BigInt(0) && (
        <div className="bg-gold-50 border border-gold-200 text-gold-600 text-xs px-3 py-2 rounded-md mb-3">
          You no longer have a balance in this token
        </div>
      )}

      <div className="text-xs text-olive-400">
        Last updated:{" "}
        {new Date(balance.lastUpdated * 1000).toLocaleDateString()}
      </div>

      {onTransfer && balance.balance > BigInt(0) && (
        <button
          onClick={() => onTransfer(balance)}
          className="mt-3 w-full bg-olive-600 hover:bg-olive-700 text-white font-medium py-2 rounded-lg shadow-sm hover:shadow-md transition-all duration-200 text-sm"
        >
          Transfer
        </button>
      )}
    </div>
  );
}

function CertificateRow({ certType, status }: CertificateSummary) {
  const chipStyle: Record<string, string> = {
    valid: "bg-olive-100 text-olive-800",
    expired: "bg-gold-100 text-gold-600",
    revoked: "bg-red-100 text-red-800",
  };

  return (
    <li className="flex justify-between items-center text-xs">
      <span className="text-olive-600">{certType}</span>
      <span className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${chipStyle[status] || "bg-cream-100 text-olive-500"}`}>
        {status}
      </span>
    </li>
  );
}
