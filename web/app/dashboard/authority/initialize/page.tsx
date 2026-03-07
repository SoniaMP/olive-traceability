"use client";

import { useState } from "react";
import Link from "next/link";
import { useWallet } from "@solana/wallet-adapter-react";
import { useProgram } from "@/lib/context/ProgramProvider";
import { initializeProgram } from "@/lib/solana/instructions";
import { Shield, AlertTriangle, Sparkles, Loader2, Check, Rocket } from "lucide-react";

export default function InitializeAuthorityPage() {
  const { publicKey } = useWallet();
  const { program } = useProgram();

  const [isInitializing, setIsInitializing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleInitialize = async () => {
    if (!publicKey || !program) return;
    setIsInitializing(true);
    setError(null);
    setSuccess(false);
    try {
      const tx = await initializeProgram(program, publicKey);
      setSuccess(true);
      console.log("Program initialized:", tx);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to initialize");
    } finally {
      setIsInitializing(false);
    }
  };

  return (
    <div>
      <div className="border-b border-cream-200 px-4 py-3">
        <div className="max-w-7xl mx-auto flex items-center gap-2.5">
          <Shield className="h-5 w-5 text-olive-500" />
          <h1 className="text-base font-semibold text-olive-800">Initialize Program</h1>
          <span className="text-sm text-olive-400 hidden sm:inline">&middot;</span>
          <p className="text-sm text-olive-400 hidden sm:inline">Set up the Solana Traceability program. This critical step can only be done once.</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-white border border-cream-200 rounded-lg p-5 mb-8">
          <div className="flex items-start gap-4">
            <AlertTriangle className="h-8 w-8 text-gold-500 flex-shrink-0 mt-1" />
            <div>
              <h2 className="text-base font-semibold text-olive-800 mb-2">Authority Required</h2>
              <p className="text-olive-600 font-medium mb-4">
                Only the program authority can initialize the program. Your wallet will be registered as the program authority.
              </p>
              <div className="space-y-2">
                <p className="text-sm text-olive-400">&#10003; Full control over role validation</p>
                <p className="text-sm text-olive-400">&#10003; Ability to manage all users</p>
                <p className="text-sm text-olive-400">&#10003; Permanent authority status</p>
              </div>
            </div>
          </div>
        </div>

        <div className="mb-8">
          <h2 className="text-lg font-semibold text-olive-800 mb-8">What Gets Initialized</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white border border-cream-200 rounded-lg p-6">
              <div className="bg-olive-200 text-olive-800 w-8 h-8 rounded-full flex items-center justify-center font-bold text-lg mb-3">1</div>
              <h3 className="text-sm font-semibold text-olive-800 mb-2">Program Authority</h3>
              <p className="text-olive-600 font-medium text-sm">
                Your wallet becomes the program authority with control over all operations.
              </p>
            </div>
            <div className="bg-white border border-cream-200 rounded-lg p-6">
              <div className="bg-olive-200 text-olive-800 w-8 h-8 rounded-full flex items-center justify-center font-bold text-lg mb-3">2</div>
              <h3 className="text-sm font-semibold text-olive-800 mb-2">Role System</h3>
              <p className="text-olive-600 font-medium text-sm">
                The role management system is activated and ready to validate users.
              </p>
            </div>
            <div className="bg-white border border-cream-200 rounded-lg p-6">
              <div className="bg-olive-200 text-olive-800 w-8 h-8 rounded-full flex items-center justify-center font-bold text-lg mb-3">3</div>
              <h3 className="text-sm font-semibold text-olive-800 mb-2">Token System</h3>
              <p className="text-olive-600 font-medium text-sm">
                The supply chain token traceability system is initialized and operational.
              </p>
            </div>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-800 px-6 py-4 rounded-lg mb-8 font-semibold">Error: {error}</div>
        )}

        {success && (
          <div className="bg-olive-50 border border-olive-200 rounded-lg p-5 mb-8">
            <div className="flex items-start gap-4">
              <Sparkles className="h-7 w-7 text-gold-500 flex-shrink-0" />
              <div>
                <h3 className="text-base font-semibold text-olive-800 mb-2">Program Initialized Successfully!</h3>
                <p className="text-olive-600 font-medium mb-4">
                  The Solana Traceability program is now ready to use. You can now validate user roles.
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="flex gap-4 flex-wrap">
          <button
            onClick={handleInitialize}
            disabled={isInitializing || success}
            className="bg-olive-600 hover:bg-olive-700 disabled:bg-gray-400 text-white font-medium py-4 px-8 rounded-lg transition text-lg flex items-center gap-2"
          >
            {isInitializing ? (
              <><Loader2 className="h-5 w-5 animate-spin" /> Initializing...</>
            ) : success ? (
              <><Check className="h-5 w-5" /> Initialized</>
            ) : (
              <><Rocket className="h-5 w-5" /> Initialize Program</>
            )}
          </button>

          <Link
            href="/dashboard/authority/validate-roles"
            className="inline-flex items-center bg-olive-600 hover:bg-olive-700 text-white font-medium py-4 px-8 rounded-lg transition text-lg gap-2"
          >
            <Check className="h-5 w-5" /> Validate Roles &rarr;
          </Link>
        </div>

        {success && (
          <div className="bg-olive-50 border border-olive-100 rounded-lg p-5 mt-12">
            <h2 className="text-lg font-semibold mb-6">Next Steps</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h3 className="text-sm font-semibold mb-3">1. Validate User Roles</h3>
                <p className="text-olive-500">
                  Go to the Validate Roles page to approve users who have requested access to the network.
                </p>
              </div>
              <div>
                <h3 className="text-sm font-semibold mb-3">2. Monitor Activity</h3>
                <p className="text-olive-500">
                  Keep track of all network activity and ensure compliance with supply chain standards.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
