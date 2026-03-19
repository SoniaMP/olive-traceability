import { useEffect, useState } from "react";
import { PublicKey } from "@solana/web3.js";
import { useProgram } from "@/lib/context/ProgramProvider";
import { Token } from "./useTokens";

function normalizeEnumValue(value: unknown): string {
  if (typeof value === "string") return value;
  if (typeof value === "object" && value) {
    return Object.keys(value)[0] || "";
  }
  return "";
}

interface UseAvailableTokensReturn {
  tokens: Token[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useAvailableTokens(
  userWallet?: PublicKey,
): UseAvailableTokensReturn {
  const { program } = useProgram();
  const [tokens, setTokens] = useState<Token[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = async () => {
    if (!program || !userWallet) {
      setTokens([]);
      setLoading(false);
      return;
    }

    try {
      setError(null);

      const [allTokenAccounts, allBalances] = await Promise.all([
        program.account.traceToken.all(),
        (program.account as any).tokenBalance.all([
          {
            memcmp: {
              offset: 40,
              bytes: userWallet.toBase58(),
            },
          },
        ]),
      ]);

      const mintsWithBalance = new Set(
        allBalances
          .filter(
            (b: any) => BigInt(b.account.balance.toString()) > BigInt(0),
          )
          .map((b: any) => b.account.tokenMint.toString()),
      );

      const available = allTokenAccounts
        .filter((account) => {
          const mint = account.account.mint.toString();
          const isCreator =
            account.account.creator.toString() ===
            userWallet.toString();
          return isCreator || mintsWithBalance.has(mint);
        })
        .map((account) => ({
          mint: account.account.mint,
          creator: account.account.creator,
          creatorRole: normalizeEnumValue(account.account.creatorRole),
          totalSupply: BigInt(
            account.account.totalSupply.toString(),
          ),
          status: normalizeEnumValue(account.account.status),
          sourceTokens: account.account.sourceTokens,
          metadata: account.account.metadata,
          createdAt: account.account.createdAt.toNumber(),
          processCount: account.account.processCount,
          certificateCount: account.account.certificateCount,
          pda: account.publicKey,
        }));

      setTokens(available);
      setLoading(false);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to fetch tokens",
      );
      setLoading(false);
    }
  };

  useEffect(() => {
    fetch();
  }, [program, userWallet]);

  return { tokens, loading, error, refetch: fetch };
}
