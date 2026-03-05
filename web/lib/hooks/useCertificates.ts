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

export interface CertificateRecord {
  tokenMint: PublicKey;
  certType: string;
  issuer: string;
  issuerWallet: PublicKey;
  documentHash: string;
  issuedDate: number;
  expiryDate: number;
  status: string;
  pda: PublicKey;
}

interface UseCertificatesReturn {
  certificates: CertificateRecord[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useCertificates(
  tokenMint?: PublicKey,
): UseCertificatesReturn {
  const { program } = useProgram();
  const [certificates, setCertificates] = useState<CertificateRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCertificates = async () => {
    if (!program) {
      setCertificates([]);
      setLoading(false);
      return;
    }

    try {
      setError(null);
      const allCerts = await (program.account as any).certificate.all();

      const formatted: CertificateRecord[] = allCerts
        .filter((acc: any) =>
          tokenMint
            ? acc.account.tokenMint.toString() === tokenMint.toString()
            : true,
        )
        .map((acc: any) => ({
          tokenMint: acc.account.tokenMint,
          certType: acc.account.certType,
          issuer: acc.account.issuer,
          issuerWallet: acc.account.issuerWallet,
          documentHash: acc.account.documentHash,
          issuedDate: acc.account.issuedDate.toNumber(),
          expiryDate: acc.account.expiryDate.toNumber(),
          status: normalizeEnumValue(acc.account.status),
          pda: acc.publicKey,
        }));

      setCertificates(formatted);
      setLoading(false);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to fetch certificates",
      );
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCertificates();
  }, [program, tokenMint?.toString()]);

  return { certificates, loading, error, refetch: fetchCertificates };
}
