"use client";

import { useState } from "react";
import { PublicKey } from "@solana/web3.js";

const CERT_TYPES = ["Calidad", "Organico", "ISO 22000", "DOP"];

interface CertificateFormProps {
  onSubmit: (data: {
    tokenMint: PublicKey;
    certType: string;
    issuerName: string;
    documentHash: string;
    expiryDate: number;
  }) => Promise<void>;
  tokens: { mint: PublicKey; metadata: string }[];
  isSubmitting: boolean;
}

export function CertificateForm({ onSubmit, tokens, isSubmitting }: CertificateFormProps) {
  const [selectedToken, setSelectedToken] = useState("");
  const [certType, setCertType] = useState(CERT_TYPES[0]);
  const [issuerName, setIssuerName] = useState("");
  const [documentHash, setDocumentHash] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedToken) {
      setError("Selecciona un token");
      return;
    }
    if (!expiryDate) {
      setError("Selecciona fecha de expiracion");
      return;
    }
    setError(null);

    const expiryTimestamp = Math.floor(new Date(expiryDate).getTime() / 1000);

    try {
      await onSubmit({
        tokenMint: new PublicKey(selectedToken),
        certType,
        issuerName,
        documentHash,
        expiryDate: expiryTimestamp,
      });
      setIssuerName("");
      setDocumentHash("");
      setExpiryDate("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al emitir certificado");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white border border-cream-200 rounded-lg p-5 space-y-4">
      <h3 className="text-xl font-semibold text-olive-800 mb-4">Emitir Certificado</h3>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-2 rounded-lg text-sm">
          {error}
        </div>
      )}

      <div>
        <label className="block text-sm font-semibold text-olive-700 mb-1">Token</label>
        <select
          value={selectedToken}
          onChange={(e) => setSelectedToken(e.target.value)}
          className="w-full border border-cream-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-olive-400"
        >
          <option value="">Seleccionar token...</option>
          {tokens.map((t) => (
            <option key={t.mint.toString()} value={t.mint.toString()}>
              {t.metadata} ({t.mint.toString().slice(0, 8)}...)
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-semibold text-olive-700 mb-1">Tipo de Certificado</label>
        <select
          value={certType}
          onChange={(e) => setCertType(e.target.value)}
          className="w-full border border-cream-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-olive-400"
        >
          {CERT_TYPES.map((type) => (
            <option key={type} value={type}>{type}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-semibold text-olive-700 mb-1">Emisor</label>
        <input
          type="text"
          value={issuerName}
          onChange={(e) => setIssuerName(e.target.value)}
          placeholder="Organismo certificador"
          className="w-full border border-cream-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-olive-400"
          maxLength={64}
        />
      </div>

      <div>
        <label className="block text-sm font-semibold text-olive-700 mb-1">Hash del Documento</label>
        <input
          type="text"
          value={documentHash}
          onChange={(e) => setDocumentHash(e.target.value)}
          placeholder="SHA-256 del certificado PDF"
          className="w-full border border-cream-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-olive-400"
          maxLength={64}
        />
      </div>

      <div>
        <label className="block text-sm font-semibold text-olive-700 mb-1">Fecha de Expiracion</label>
        <input
          type="date"
          value={expiryDate}
          onChange={(e) => setExpiryDate(e.target.value)}
          className="w-full border border-cream-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-olive-400"
        />
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full bg-olive-700 text-white font-bold py-3 rounded-lg hover:bg-olive-800 transition disabled:opacity-50"
      >
        {isSubmitting ? "Emitiendo..." : "Emitir Certificado"}
      </button>
    </form>
  );
}
