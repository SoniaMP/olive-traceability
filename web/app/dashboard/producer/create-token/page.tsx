"use client";

import { useState } from "react";
import { Keypair } from "@solana/web3.js";
import { useWallet } from "@solana/wallet-adapter-react";
import { useRouter } from "next/navigation";
import { useProgram } from "@/lib/context/ProgramProvider";
import { createToken } from "@/lib/solana/instructions";
import { Package, FileText, Hash, Loader2, Check } from "lucide-react";

export default function CreateTokenPage() {
  const router = useRouter();
  const { publicKey } = useWallet();
  const { program } = useProgram();

  const [metadata, setMetadata] = useState("");
  const [amount, setAmount] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!publicKey || !program || !metadata || !amount) return;

    setIsSubmitting(true);
    setError(null);

    try {
      const mint = Keypair.generate();
      const amountBig = BigInt(amount);

      if (amountBig <= BigInt(0)) {
        throw new Error("Amount must be greater than zero");
      }

      if (metadata.length > 256) {
        throw new Error("Metadata exceeds maximum length of 256 characters");
      }

      await createToken(program, publicKey, mint, amountBig, metadata);
      router.push("/dashboard/producer/my-tokens");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create token");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <div className="border-b border-cream-200 px-4 py-3 mb-8">
        <div className="max-w-7xl mx-auto flex items-center gap-2.5">
          <Package className="h-5 w-5 text-olive-500" />
          <h1 className="text-base font-semibold text-olive-800">Create New Token</h1>
          <span className="text-sm text-olive-400 hidden sm:inline">&middot;</span>
          <p className="text-sm text-olive-400 hidden sm:inline">Create a new product token to start tracking in the supply chain</p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 pb-8">
        <form onSubmit={handleSubmit} className="bg-white border border-cream-200 rounded-lg p-5 space-y-6">
          <div>
            <label htmlFor="metadata" className="block text-sm font-semibold text-olive-800 mb-3">
              <FileText className="inline h-4 w-4 mr-1" /> Token Metadata
            </label>
            <input
              id="metadata"
              type="text"
              value={metadata}
              onChange={(e) => setMetadata(e.target.value)}
              placeholder="e.g., Lote 001 - Organic Coffee"
              maxLength={256}
              className="w-full px-4 py-3 text-olive-800 bg-cream-50 border border-cream-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-olive-400 focus:bg-white"
              required
            />
            <p className="text-xs text-olive-400 mt-2">
              {metadata.length}/256 characters
            </p>
          </div>

          <div>
            <label htmlFor="amount" className="block text-sm font-semibold text-olive-800 mb-3">
              <Hash className="inline h-4 w-4 mr-1" /> Amount
            </label>
            <input
              id="amount"
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="e.g., 1000"
              min="1"
              className="w-full px-4 py-3 text-olive-800 bg-cream-50 border border-cream-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-olive-400 focus:bg-white"
              required
            />
            <p className="text-xs text-olive-400 mt-2">
              Total units of this token
            </p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-800 px-6 py-4 rounded-lg font-semibold">
              {error}
            </div>
          )}

          <div className="flex gap-4 pt-4">
            <button
              type="submit"
              disabled={isSubmitting || !metadata || !amount}
              className="flex-1 bg-olive-600 hover:bg-olive-700 disabled:bg-gray-400 text-white font-medium py-3 rounded-lg transition flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <><Loader2 className="h-4 w-4 animate-spin" /> Creating...</>
              ) : (
                <><Check className="h-4 w-4" /> Create Token</>
              )}
            </button>
            <button
              type="button"
              onClick={() => router.back()}
              className="px-6 bg-cream-200 hover:bg-cream-300 text-olive-800 font-semibold py-3 rounded-lg transition"
            >
              &larr; Cancel
            </button>
          </div>
      </form>
      </div>
    </div>
  );
}
