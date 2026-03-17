import { useEffect, useState } from "react";
import { PublicKey } from "@solana/web3.js";
import { useProgram } from "@/lib/context/ProgramProvider";

export interface TokenHolder {
  tokenMint: string;
  owner: PublicKey;
  balance: bigint;
}

interface UseTokenHoldersReturn {
  holders: Map<string, TokenHolder[]>;
  loading: boolean;
  refetch: () => Promise<void>;
}

export function useTokenHolders(tokenMints: PublicKey[]): UseTokenHoldersReturn {
  const { program } = useProgram();
  const [holders, setHolders] = useState<Map<string, TokenHolder[]>>(new Map());
  const [loading, setLoading] = useState(false);

  const fetchHolders = async () => {
    if (!program || tokenMints.length === 0) {
      setHolders(new Map());
      return;
    }

    setLoading(true);
    try {
      const allBalances = await (program.account as any).tokenBalance.all();
      const holdersMap = new Map<string, TokenHolder[]>();

      for (const account of allBalances) {
        const mint = account.account.tokenMint.toString();
        const balance = BigInt(account.account.balance.toString());
        if (balance === BigInt(0)) continue;

        const entry: TokenHolder = {
          tokenMint: mint,
          owner: account.account.owner,
          balance,
        };

        const existing = holdersMap.get(mint) || [];
        existing.push(entry);
        holdersMap.set(mint, existing);
      }

      setHolders(holdersMap);
    } catch {
      setHolders(new Map());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHolders();
  }, [program, tokenMints.length]);

  return { holders, loading, refetch: fetchHolders };
}
