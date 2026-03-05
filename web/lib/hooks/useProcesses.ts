import { useEffect, useState } from "react";
import { PublicKey } from "@solana/web3.js";
import { useProgram } from "@/lib/context/ProgramProvider";

export interface ProcessRecord {
  tokenMint: PublicKey;
  processType: string;
  operator: PublicKey;
  location: string;
  inputQuantity: bigint;
  outputQuantity: bigint;
  metadata: string;
  timestamp: number;
  pda: PublicKey;
}

interface UseProcessesReturn {
  processes: ProcessRecord[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useProcesses(tokenMint?: PublicKey): UseProcessesReturn {
  const { program } = useProgram();
  const [processes, setProcesses] = useState<ProcessRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProcesses = async () => {
    if (!program) {
      setProcesses([]);
      setLoading(false);
      return;
    }

    try {
      setError(null);
      const allProcesses = await (program.account as any).process.all();

      const formatted: ProcessRecord[] = allProcesses
        .filter((acc: any) =>
          tokenMint
            ? acc.account.tokenMint.toString() === tokenMint.toString()
            : true,
        )
        .map((acc: any) => ({
          tokenMint: acc.account.tokenMint,
          processType: acc.account.processType,
          operator: acc.account.operator,
          location: acc.account.location,
          inputQuantity: BigInt(acc.account.inputQuantity.toString()),
          outputQuantity: BigInt(acc.account.outputQuantity.toString()),
          metadata: acc.account.metadata,
          timestamp: acc.account.timestamp.toNumber(),
          pda: acc.publicKey,
        }));

      setProcesses(formatted);
      setLoading(false);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to fetch processes",
      );
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProcesses();
  }, [program, tokenMint?.toString()]);

  return { processes, loading, error, refetch: fetchProcesses };
}
