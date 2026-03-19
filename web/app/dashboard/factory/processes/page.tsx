"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useWallet } from "@solana/wallet-adapter-react";
import { useProgram } from "@/lib/context/ProgramProvider";
import { useCachedRole } from "@/lib/context/RoleProvider";
import { useAvailableTokens } from "@/lib/hooks/useAvailableTokens";
import { useProcesses } from "@/lib/hooks/useProcesses";
import { recordProcess } from "@/lib/solana/instructions";
import { ProcessForm } from "@/components/process/ProcessForm";
import { ProcessCard } from "@/components/process/ProcessCard";
import { PublicKey } from "@solana/web3.js";
import { Loader2, ClipboardList } from "lucide-react";

export default function ProcessesPage() {
  const router = useRouter();
  const { publicKey } = useWallet();
  const { program } = useProgram();
  const { role, loading: roleLoading } = useCachedRole();
  const { tokens, loading: tokensLoading } = useAvailableTokens(publicKey!);
  const { processes, loading: processesLoading, refetch } = useProcesses();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedMint, setSelectedMint] = useState<PublicKey | undefined>();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (!roleLoading && role && role !== "factory") router.push("/dashboard");
  }, [role, roleLoading, router]);

  const handleSubmit = async (data: {
    tokenMint: PublicKey;
    processType: string;
    location: string;
    inputQuantity: bigint;
    outputQuantity: bigint;
    metadata: string;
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
      await recordProcess(
        program,
        publicKey,
        data.tokenMint,
        tokenAccount.processCount,
        data.processType,
        data.location,
        data.inputQuantity,
        data.outputQuantity,
        data.metadata,
      );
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
  const filteredProcesses = selectedMint
    ? processes.filter(
        (p) => p.tokenMint.toString() === selectedMint.toString(),
      )
    : processes;

  return (
    <div>
      <div className="border-b border-cream-200 px-4 py-3">
        <div className="max-w-7xl mx-auto flex items-center gap-2.5">
          <ClipboardList className="h-5 w-5 text-olive-500" />
          <h1 className="text-base font-semibold text-olive-800">Industrial Processes</h1>
          <span className="text-sm text-olive-400 hidden sm:inline">&middot;</span>
          <p className="text-sm text-olive-400 hidden sm:inline">Register each stage of the olive packaging process.</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1">
            <ProcessForm
              onSubmit={handleSubmit}
              tokens={tokenOptions}
              isSubmitting={isSubmitting}
            />
          </div>
          <div className="lg:col-span-2">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-sm font-semibold text-olive-800">
                Registered Processes ({filteredProcesses.length})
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
            {processesLoading ? (
              <p className="text-olive-400">Loading processes...</p>
            ) : filteredProcesses.length === 0 ? (
              <div className="bg-cream-50 border border-cream-200 rounded-lg p-5 text-center">
                <ClipboardList className="h-7 w-7 text-olive-300 mx-auto mb-3" />
                <p className="text-olive-400">No registered processes</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredProcesses.map((process, idx) => (
                  <ProcessCard key={idx} process={process} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
