"use client";

import { useState } from "react";
import { PublicKey } from "@solana/web3.js";

const PROCESS_TYPES = [
  "Recepcion",
  "Seleccion",
  "Lavado",
  "Curado",
  "Envasado",
  "Etiquetado",
  "Empaquetado",
];

interface ProcessFormProps {
  onSubmit: (data: {
    tokenMint: PublicKey;
    processType: string;
    location: string;
    inputQuantity: bigint;
    outputQuantity: bigint;
    metadata: string;
  }) => Promise<void>;
  tokens: { mint: PublicKey; metadata: string }[];
  isSubmitting: boolean;
}

export function ProcessForm({ onSubmit, tokens, isSubmitting }: ProcessFormProps) {
  const [selectedToken, setSelectedToken] = useState("");
  const [processType, setProcessType] = useState(PROCESS_TYPES[0]);
  const [location, setLocation] = useState("");
  const [inputQty, setInputQty] = useState("");
  const [outputQty, setOutputQty] = useState("");
  const [metadata, setMetadata] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedToken) {
      setError("Selecciona un token");
      return;
    }
    setError(null);

    try {
      await onSubmit({
        tokenMint: new PublicKey(selectedToken),
        processType,
        location,
        inputQuantity: BigInt(inputQty || "0"),
        outputQuantity: BigInt(outputQty || "0"),
        metadata,
      });
      setLocation("");
      setInputQty("");
      setOutputQty("");
      setMetadata("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al registrar proceso");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white border border-cream-200 rounded-lg p-5 space-y-4">
      <h3 className="text-xl font-semibold text-olive-800 mb-4">Registrar Proceso</h3>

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
        <label className="block text-sm font-semibold text-olive-700 mb-1">Tipo de Proceso</label>
        <select
          value={processType}
          onChange={(e) => setProcessType(e.target.value)}
          className="w-full border border-cream-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-olive-400"
        >
          {PROCESS_TYPES.map((type) => (
            <option key={type} value={type}>{type}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-semibold text-olive-700 mb-1">Ubicacion</label>
        <input
          type="text"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="Planta de envasado, Linea 1"
          className="w-full border border-cream-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-olive-400"
          maxLength={64}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-semibold text-olive-700 mb-1">Cantidad Entrada</label>
          <input
            type="number"
            value={inputQty}
            onChange={(e) => setInputQty(e.target.value)}
            placeholder="500"
            className="w-full border border-cream-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-olive-400"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-olive-700 mb-1">Cantidad Salida</label>
          <input
            type="number"
            value={outputQty}
            onChange={(e) => setOutputQty(e.target.value)}
            placeholder="480"
            className="w-full border border-cream-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-olive-400"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-semibold text-olive-700 mb-1">Notas</label>
        <textarea
          value={metadata}
          onChange={(e) => setMetadata(e.target.value)}
          placeholder="Observaciones del proceso..."
          className="w-full border border-cream-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-olive-400"
          rows={2}
          maxLength={128}
        />
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full bg-olive-700 text-white font-bold py-3 rounded-lg hover:bg-olive-800 transition disabled:opacity-50"
      >
        {isSubmitting ? "Registrando..." : "Registrar Proceso"}
      </button>
    </form>
  );
}
