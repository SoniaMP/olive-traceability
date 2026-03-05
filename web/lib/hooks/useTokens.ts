import { useEffect, useState } from "react";
import { PublicKey } from "@solana/web3.js";
import { useProgram } from "@/lib/context/ProgramProvider";

function normalizeEnumValue(value: unknown): string {
  if (typeof value === "string") return value;
  if (typeof value === "object" && value) {
    return Object.keys(value)[0] || "";
  }
  return "";
}

export interface Token {
  mint: PublicKey;
  creator: PublicKey;
  creatorRole: string;
  totalSupply: bigint;
  status: string;
  sourceTokens: PublicKey[];
  metadata: string;
  createdAt: number;
  processCount: number;
  certificateCount: number;
  pda: PublicKey;
}

interface UseTokensReturn {
  tokens: Token[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useTokens(userWallet?: PublicKey): UseTokensReturn {
  const { program } = useProgram();
  const [tokens, setTokens] = useState<Token[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTokens = async () => {
    if (!program || !userWallet) {
      setTokens([]);
      setLoading(false);
      return;
    }

    try {
      setError(null);
      const allTokenAccounts = await program.account.traceToken.all();

      const createdByUser = allTokenAccounts
        .filter(
          (account) =>
            account.account.creator.toString() === userWallet.toString(),
        )
        .map((account) => ({
          mint: account.account.mint,
          creator: account.account.creator,
          creatorRole: normalizeEnumValue(account.account.creatorRole),
          totalSupply: BigInt(account.account.totalSupply.toString()),
          status: normalizeEnumValue(account.account.status),
          sourceTokens: account.account.sourceTokens,
          metadata: account.account.metadata,
          createdAt: account.account.createdAt.toNumber(),
          processCount: account.account.processCount,
          certificateCount: account.account.certificateCount,
          pda: account.publicKey,
        }));

      setTokens(createdByUser);
      setLoading(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch tokens");
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTokens();
  }, [program, userWallet]);

  return { tokens, loading, error, refetch: fetchTokens };
}
