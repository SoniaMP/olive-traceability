import { useEffect, useState } from "react";
import { useProgram } from "@/lib/context/ProgramProvider";
import { PendingTransfer } from "@/lib/hooks/useTransfers";
import { CertificateSummary } from "@/lib/utils/tokenTraceability";
import { resolveProducer } from "@/lib/utils/resolveProducer";

function normalizeEnumValue(value: unknown): string {
  if (typeof value === "string") return value;
  if (typeof value === "object" && value) {
    return Object.keys(value)[0] || "";
  }
  return "";
}

interface TransferDetail {
  metadata: string;
  producerAddress?: string;
  certificates: CertificateSummary[];
}

/**
 * Fetch enriched details (metadata, producer origin, certificates)
 * for a list of pending transfers.
 */
export function useTransferDetails(
  transfers: PendingTransfer[],
): Map<string, TransferDetail> {
  const { program } = useProgram();
  const [details, setDetails] = useState<Map<string, TransferDetail>>(new Map());

  useEffect(() => {
    const fetchDetails = async () => {
      if (!program || transfers.length === 0) {
        setDetails(new Map());
        return;
      }

      const uniqueMints = [...new Set(transfers.map((t) => t.tokenMint.toString()))];
      const result = new Map<string, TransferDetail>();

      for (const mint of uniqueMints) {
        try {
          const detail = await fetchDetailForMint(program, mint);
          result.set(mint, detail);
        } catch {
          result.set(mint, { metadata: mint, certificates: [] });
        }
      }

      setDetails(result);
    };

    fetchDetails();
  }, [program, transfers.length, transfers.map((t) => t.tokenMint.toString()).join(",")]);

  return details;
}

async function fetchDetailForMint(
  program: any,
  mint: string,
): Promise<TransferDetail> {
  const tokenAccounts = await program.account.traceToken.all([
    { memcmp: { offset: 8, bytes: mint } },
  ]);

  const metadata = tokenAccounts.length > 0
    ? tokenAccounts[0].account.metadata
    : mint;

  const producerAddress = await resolveProducer(program, tokenAccounts);

  const allCerts = await program.account.certificate.all();
  const certificates: CertificateSummary[] = allCerts
    .filter((c: any) => c.account.tokenMint.toString() === mint)
    .map((c: any) => ({
      certType: c.account.certType,
      status: normalizeEnumValue(c.account.status),
    }));

  return { metadata, producerAddress, certificates };
}
