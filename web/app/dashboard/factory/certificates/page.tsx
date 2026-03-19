"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useWallet } from "@solana/wallet-adapter-react";
import { useProgram } from "@/lib/context/ProgramProvider";
import { useCachedRole } from "@/lib/context/RoleProvider";
import { useAvailableTokens } from "@/lib/hooks/useAvailableTokens";
import { useCertificates } from "@/lib/hooks/useCertificates";
import { issueCertificate, revokeCertificate } from "@/lib/solana/instructions";
import { CertificateForm } from "@/components/certificate/CertificateForm";
import { CertificateCard } from "@/components/certificate/CertificateCard";
import { PublicKey } from "@solana/web3.js";
import { Loader2, Award } from "lucide-react";

export default function CertificatesPage() {
  const router = useRouter();
  const { publicKey } = useWallet();
  const { program } = useProgram();
  const { role, isAuthority, loading: roleLoading } = useCachedRole();
  const { tokens, loading: tokensLoading } = useAvailableTokens(publicKey!);
  const { certificates, loading: certsLoading, refetch } = useCertificates();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedMint, setSelectedMint] = useState<PublicKey | undefined>();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (!roleLoading && role && role !== "factory" && !isAuthority)
      router.push("/dashboard");
  }, [role, roleLoading, isAuthority, router]);

  const handleSubmit = async (data: {
    tokenMint: PublicKey;
    certType: string;
    issuerName: string;
    documentHash: string;
    expiryDate: number;
  }) => {
    if (!publicKey || !program) return;
    setIsSubmitting(true);
    try {
      const tokenAccount = await program.account.traceToken.fetch(
        PublicKey.findProgramAddressSync(
          [Buffer.from("trace_token"), data.tokenMint.toBuffer()],
          program.programId,
        )[0],
      );
      await issueCertificate(
        program,
        publicKey,
        data.tokenMint,
        tokenAccount.certificateCount,
        data.certType,
        data.issuerName,
        data.documentHash,
        data.expiryDate,
      );
      await refetch();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRevoke = async (certPda: string) => {
    if (!publicKey || !program) return;
    setIsSubmitting(true);
    try {
      await revokeCertificate(program, publicKey, new PublicKey(certPda));
      await refetch();
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isClient || roleLoading || tokensLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader2 className="h-8 w-8 text-olive-600 animate-spin mx-auto mb-4" />
          <p className="text-lg text-olive-500">Loading...</p>
        </div>
      </div>
    );
  }

  const tokenOptions = tokens.map((t) => ({
    mint: t.mint,
    metadata: t.metadata,
  }));
  const filteredCerts = selectedMint
    ? certificates.filter(
        (c) => c.tokenMint.toString() === selectedMint.toString(),
      )
    : certificates;

  return (
    <div>
      <div className="border-b border-cream-200 px-4 py-3">
        <div className="max-w-7xl mx-auto flex items-center gap-2.5">
          <Award className="h-5 w-5 text-olive-500" />
          <h1 className="text-base font-semibold text-olive-800">Certificates</h1>
          <span className="text-sm text-olive-400 hidden sm:inline">&middot;</span>
          <p className="text-sm text-olive-400 hidden sm:inline">Issue and manage quality, origin and regulatory certificates.</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1">
            <CertificateForm
              onSubmit={handleSubmit}
              tokens={tokenOptions}
              isSubmitting={isSubmitting}
            />
          </div>
          <div className="lg:col-span-2">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-sm font-semibold text-olive-800">
                Certificates ({filteredCerts.length})
              </h3>
              <select
                onChange={(e) =>
                  setSelectedMint(
                    e.target.value ? new PublicKey(e.target.value) : undefined,
                  )
                }
                className="border border-cream-200 rounded-lg px-3 py-1 text-sm focus:ring-2 focus:ring-olive-400"
              >
                <option value="">All tokens</option>
                {tokenOptions.map((t) => (
                  <option key={t.mint.toString()} value={t.mint.toString()}>
                    {t.metadata.slice(0, 20)}
                  </option>
                ))}
              </select>
            </div>
            {certsLoading ? (
              <p className="text-olive-400">Loading certificates...</p>
            ) : filteredCerts.length === 0 ? (
              <div className="bg-cream-50 border border-cream-200 rounded-lg p-5 text-center">
                <Award className="h-7 w-7 text-olive-300 mx-auto mb-3" />
                <p className="text-olive-400">No certificates issued</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredCerts.map((cert, idx) => (
                  <CertificateCard
                    key={idx}
                    certificate={cert}
                    isAuthority={isAuthority}
                    onRevoke={handleRevoke}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
