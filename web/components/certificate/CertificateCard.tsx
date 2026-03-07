"use client";

import { CertificateRecord } from "@/lib/hooks/useCertificates";
import { formatAddress, formatDate } from "@/lib/utils/format";

interface CertificateCardProps {
  certificate: CertificateRecord;
  onRevoke?: (pda: string) => void;
  isAuthority?: boolean;
}

export function CertificateCard({ certificate, onRevoke, isAuthority }: CertificateCardProps) {
  const statusColor = {
    valid: "bg-olive-100 text-olive-800",
    expired: "bg-gold-100 text-gold-600",
    revoked: "bg-red-100 text-red-800",
  }[certificate.status] || "bg-cream-100 text-olive-700";

  const statusLabel = {
    valid: "Valid",
    expired: "Expired",
    revoked: "Revoked",
  }[certificate.status] || certificate.status;

  return (
    <div className="bg-white border border-cream-200 rounded-xl shadow-sm p-4 hover:shadow-md transition-shadow duration-200">
      <div className="flex justify-between items-start mb-3">
        <span className="bg-olive-700 text-white px-3 py-1 rounded-full text-xs font-bold">
          {certificate.certType}
        </span>
        <span className={`px-2 py-1 rounded-full text-xs font-bold ${statusColor}`}>
          {statusLabel}
        </span>
      </div>

      <div className="space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-olive-400">Token:</span>
          <span className="font-mono text-xs">{formatAddress(certificate.tokenMint)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-olive-400">Issuer:</span>
          <span className="text-xs">{certificate.issuer || formatAddress(certificate.issuerWallet)}</span>
        </div>
        {certificate.documentHash && (
          <div className="flex justify-between">
            <span className="text-olive-400">Hash:</span>
            <span className="font-mono text-xs">{certificate.documentHash.slice(0, 16)}...</span>
          </div>
        )}
        <div className="flex justify-between">
          <span className="text-olive-400">Issued:</span>
          <span className="text-xs">{formatDate(certificate.issuedDate)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-olive-400">Expires:</span>
          <span className="text-xs">{formatDate(certificate.expiryDate)}</span>
        </div>
      </div>

      {isAuthority && certificate.status === "valid" && onRevoke && (
        <button
          onClick={() => onRevoke(certificate.pda.toString())}
          className="mt-3 w-full bg-terra-500 text-white font-bold py-2 rounded-lg text-sm hover:bg-terra-600 transition"
        >
          Revoke
        </button>
      )}
    </div>
  );
}
