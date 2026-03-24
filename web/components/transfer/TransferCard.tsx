"use client";

import { formatAddress, formatAmount, formatRole } from "@/lib/utils/format";
import { CertificateSummary } from "@/lib/utils/tokenTraceability";
import { formatDistance } from "date-fns";

interface TransferCardProps {
  tokenLabel: string;
  amount: bigint;
  initiatedAt: number;
  fromAddress: string;
  toAddress: string;
  rolesByWallet: Map<string, string>;
  isReceived: boolean;
  isAccepting: boolean;
  onAccept?: () => void;
  producerAddress?: string;
  certificates?: CertificateSummary[];
}

function CertificateChip({ certType, status }: CertificateSummary) {
  const colorClass =
    status === "valid" ? "bg-olive-100 text-olive-800" :
    status === "expired" ? "bg-gold-100 text-gold-600" :
    status === "revoked" ? "bg-red-100 text-red-800" :
    "bg-cream-100 text-olive-500";

  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium ${colorClass}`}>
      {certType}
      <span className="opacity-60">({status})</span>
    </span>
  );
}

function WalletBadge({ address, role }: { address: string; role?: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      {role && <span className="font-medium text-olive-700">{formatRole(role)}</span>}
      <span className="bg-cream-100 text-olive-500 px-1.5 py-0.5 rounded-full text-[10px] font-mono">
        {formatAddress(address)}
      </span>
    </span>
  );
}

export function TransferCard({
  tokenLabel,
  amount,
  initiatedAt,
  fromAddress,
  toAddress,
  rolesByWallet,
  isReceived,
  isAccepting,
  onAccept,
  producerAddress,
  certificates,
}: TransferCardProps) {
  return (
    <div className="bg-white border border-cream-200 rounded-lg p-4">
      <div className="flex justify-between items-start mb-2">
        <div>
          <p className="font-semibold text-olive-800">{tokenLabel}</p>
          <p className="text-sm text-olive-500">Amount: {formatAmount(amount)}</p>
        </div>
        <span className="text-xs text-olive-400">
          {formatDistance(new Date(initiatedAt * 1000), new Date(), { addSuffix: true })}
        </span>
      </div>

      <div className="text-xs text-olive-400 space-y-1.5">
        <p>From: <WalletBadge address={fromAddress} role={rolesByWallet.get(fromAddress)} /></p>
        <p>To: <WalletBadge address={toAddress} role={rolesByWallet.get(toAddress)} /></p>
        {producerAddress && (
          <p>
            Origin:{" "}
            <WalletBadge address={producerAddress} role={rolesByWallet.get(producerAddress) || "producer"} />
          </p>
        )}
      </div>

      {certificates && certificates.length > 0 && (
        <div className="mt-2.5">
          <p className="text-xs text-olive-400 mb-1">Certificates</p>
          <div className="flex flex-wrap gap-1.5">
            {certificates.map((cert, i) => (
              <CertificateChip key={i} certType={cert.certType} status={cert.status} />
            ))}
          </div>
        </div>
      )}

      {isReceived && onAccept && (
        <button
          onClick={onAccept}
          disabled={isAccepting}
          className="mt-3 w-full bg-olive-600 hover:bg-olive-700 disabled:bg-gray-400 text-white font-semibold py-2 rounded-lg transition text-sm"
        >
          {isAccepting ? "Accepting..." : "Accept Transfer"}
        </button>
      )}
    </div>
  );
}
