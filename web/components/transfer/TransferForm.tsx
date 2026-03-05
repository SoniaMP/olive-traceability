"use client";

import { useState } from "react";
import { PublicKey } from "@solana/web3.js";
import { Token } from "@/lib/hooks/useTokens";
import { initiateTransfer } from "@/lib/solana/instructions";
import { Program } from "@coral-xyz/anchor";
import { Traza } from "@/types/traza";
import { formatAddress } from "@/lib/utils/format";
import { Package, Hash, User, CheckCircle } from "lucide-react";

interface TransferFormProps {
  program: Program<Traza>;
  from: PublicKey;
  tokens: Token[];
  onSuccess?: () => void;
}

export function TransferForm({ program, from, tokens, onSuccess }: TransferFormProps) {
  const [selectedTokenMint, setSelectedTokenMint] = useState("");
  const [transferAmount, setTransferAmount] = useState("");
  const [recipientAddress, setRecipientAddress] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedToken = selectedTokenMint
    ? tokens.find((t) => t.mint.toString() === selectedTokenMint)
    : null;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedToken || !recipientAddress || !transferAmount) return;

    setIsSubmitting(true);
    setError(null);

    try {
      const recipient = new PublicKey(recipientAddress);
      const amount = BigInt(transferAmount);

      if (amount <= BigInt(0)) {
        throw new Error("La cantidad debe ser mayor que cero");
      }

      if (amount > selectedToken.totalSupply) {
        throw new Error(
          `Cantidad excede el total (${selectedToken.totalSupply.toString()})`,
        );
      }

      await initiateTransfer(program, from, recipient, selectedToken.mint, amount);

      setSelectedTokenMint("");
      setTransferAmount("");
      setRecipientAddress("");
      onSuccess?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error en transferencia");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label htmlFor="token" className="block text-sm font-medium text-olive-700 mb-2">
          <Package className="inline h-4 w-4 mr-1" /> Seleccionar Token
        </label>
        {tokens.length === 0 ? (
          <div className="w-full px-4 py-3 text-base text-olive-500 bg-cream-50 border border-cream-300 rounded-lg">
            No hay tokens disponibles
          </div>
        ) : (
          <select
            id="token"
            value={selectedTokenMint}
            onChange={(e) => {
              setSelectedTokenMint(e.target.value);
              setTransferAmount("");
            }}
            className="w-full px-4 py-3 text-base text-olive-900 bg-cream-50 border border-cream-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-olive-400 focus:bg-white cursor-pointer"
            required
          >
            <option value="">Seleccionar token...</option>
            {tokens.map((token) => (
              <option key={token.mint.toString()} value={token.mint.toString()}>
                {token.metadata} ({token.totalSupply.toString()} uds)
              </option>
            ))}
          </select>
        )}
      </div>

      {selectedToken && (
        <div>
          <label htmlFor="amount" className="block text-sm font-medium text-olive-700 mb-2">
            <Hash className="inline h-4 w-4 mr-1" /> Cantidad
          </label>
          <input
            id="amount"
            type="number"
            value={transferAmount}
            onChange={(e) => setTransferAmount(e.target.value)}
            placeholder="ej: 100"
            min="1"
            max={selectedToken.totalSupply.toString()}
            className="w-full px-4 py-3 text-base text-olive-900 bg-cream-50 border border-cream-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-olive-400 focus:bg-white"
            required
          />
          <p className="text-xs text-olive-500 font-semibold mt-2">
            Disponible: {selectedToken.totalSupply.toString()} uds
          </p>
        </div>
      )}

      <div>
        <label htmlFor="recipient" className="block text-sm font-medium text-olive-700 mb-2">
          <User className="inline h-4 w-4 mr-1" /> Direccion Destinatario
        </label>
        <input
          id="recipient"
          type="text"
          value={recipientAddress}
          onChange={(e) => setRecipientAddress(e.target.value)}
          placeholder="ej: 9B5X..."
          className="w-full px-4 py-3 text-base text-olive-900 bg-cream-50 border border-cream-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-olive-400 focus:bg-white"
          required
        />
      </div>

      {selectedToken && transferAmount && (
        <div className="p-4 bg-cream-50 border border-cream-200 rounded-lg">
          <p className="text-sm font-medium text-olive-700 mb-2">
            <CheckCircle className="inline h-4 w-4 mr-1" /> Resumen
          </p>
          <div className="space-y-1.5 text-sm text-olive-600">
            <p>Token: {selectedToken.metadata}</p>
            <p>Cantidad: {transferAmount} uds</p>
            <p>Para: {formatAddress(recipientAddress)}</p>
          </div>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 px-6 py-4 rounded-lg font-semibold">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={isSubmitting || !selectedToken || !transferAmount || !recipientAddress}
        className="w-full bg-olive-600 hover:bg-olive-700 disabled:bg-gray-300 text-white font-medium py-2.5 rounded-lg transition text-sm"
      >
        {isSubmitting ? "Enviando..." : "Iniciar Transferencia"}
      </button>
    </form>
  );
}
