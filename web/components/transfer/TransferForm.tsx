"use client";

import { useState } from "react";
import { PublicKey } from "@solana/web3.js";
import { Token } from "@/lib/hooks/useTokens";
import { initiateTransfer } from "@/lib/solana/instructions";
import { Program } from "@coral-xyz/anchor";
import { Traza } from "@/types/traza";
import { formatAddress } from "@/lib/utils/format";
import { Package, Hash, User, CheckCircle, AlertTriangle } from "lucide-react";

interface TransferFormProps {
  program: Program<Traza>;
  from: PublicKey;
  tokens: Token[];
  senderRole?: string;
  initialTokenMint?: string;
  onSuccess?: () => void;
}

export function TransferForm({ program, from, tokens, senderRole, initialTokenMint, onSuccess }: TransferFormProps) {
  const [selectedTokenMint, setSelectedTokenMint] = useState(initialTokenMint ?? "");
  const [transferAmount, setTransferAmount] = useState("");
  const [recipientAddress, setRecipientAddress] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedToken = selectedTokenMint
    ? tokens.find((t) => t.mint.toString() === selectedTokenMint)
    : null;

  const isFactoryBlocked =
    senderRole === "factory" &&
    selectedToken != null &&
    (selectedToken.processCount === 0 || selectedToken.certificateCount === 0);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedToken || !recipientAddress || !transferAmount) return;

    setIsSubmitting(true);
    setError(null);

    try {
      const recipient = new PublicKey(recipientAddress);
      const amount = BigInt(transferAmount);

      if (amount <= BigInt(0)) {
        throw new Error("Amount must be greater than zero");
      }

      if (amount > selectedToken.totalSupply) {
        throw new Error(
          `Amount exceeds total (${selectedToken.totalSupply.toString()})`,
        );
      }

      await initiateTransfer(program, from, recipient, selectedToken.mint, amount);

      setSelectedTokenMint("");
      setTransferAmount("");
      setRecipientAddress("");
      onSuccess?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Transfer error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label htmlFor="token" className="block text-sm font-medium text-olive-700 mb-2">
          <Package className="inline h-4 w-4 mr-1" /> Select Token
        </label>
        {tokens.length === 0 ? (
          <div className="w-full px-4 py-3 text-base text-olive-500 bg-cream-50 border border-cream-300 rounded-lg">
            No tokens available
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
            <option value="">Select token...</option>
            {tokens.map((token) => (
              <option key={token.mint.toString()} value={token.mint.toString()}>
                {token.metadata} ({token.totalSupply.toString()} units)
              </option>
            ))}
          </select>
        )}
      </div>

      {isFactoryBlocked && selectedToken && (
        <div className="bg-amber-50 border border-amber-300 text-amber-800 px-4 py-3 rounded-lg text-sm">
          <AlertTriangle className="inline h-4 w-4 mr-1.5 -mt-0.5" />
          <span className="font-semibold">Transfer blocked:</span>
          <ul className="mt-1 ml-6 list-disc">
            {selectedToken.processCount === 0 && (
              <li>At least one process must be recorded</li>
            )}
            {selectedToken.certificateCount === 0 && (
              <li>At least one certificate must be issued</li>
            )}
          </ul>
        </div>
      )}

      {selectedToken && (
        <div>
          <label htmlFor="amount" className="block text-sm font-medium text-olive-700 mb-2">
            <Hash className="inline h-4 w-4 mr-1" /> Amount
          </label>
          <input
            id="amount"
            type="number"
            value={transferAmount}
            onChange={(e) => setTransferAmount(e.target.value)}
            placeholder="e.g.: 100"
            min="1"
            max={selectedToken.totalSupply.toString()}
            className="w-full px-4 py-3 text-base text-olive-900 bg-cream-50 border border-cream-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-olive-400 focus:bg-white"
            required
          />
          <p className="text-xs text-olive-500 font-semibold mt-2">
            Available: {selectedToken.totalSupply.toString()} units
          </p>
        </div>
      )}

      <div>
        <label htmlFor="recipient" className="block text-sm font-medium text-olive-700 mb-2">
          <User className="inline h-4 w-4 mr-1" /> Recipient Address
        </label>
        <input
          id="recipient"
          type="text"
          value={recipientAddress}
          onChange={(e) => setRecipientAddress(e.target.value)}
          placeholder="e.g.: 9B5X..."
          className="w-full px-4 py-3 text-base text-olive-900 bg-cream-50 border border-cream-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-olive-400 focus:bg-white"
          required
        />
      </div>

      {selectedToken && transferAmount && (
        <div className="p-4 bg-cream-50 border border-cream-200 rounded-lg">
          <p className="text-sm font-medium text-olive-700 mb-2">
            <CheckCircle className="inline h-4 w-4 mr-1" /> Summary
          </p>
          <div className="space-y-1.5 text-sm text-olive-600">
            <p>Token: {selectedToken.metadata}</p>
            <p>Amount: {transferAmount} units</p>
            <p>To: {formatAddress(recipientAddress)}</p>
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
        disabled={isSubmitting || !selectedToken || !transferAmount || !recipientAddress || isFactoryBlocked}
        className="w-full bg-olive-600 hover:bg-olive-700 disabled:bg-gray-300 text-white font-medium py-2.5 rounded-lg transition text-sm"
      >
        {isSubmitting ? "Sending..." : "Start Transfer"}
      </button>
    </form>
  );
}
