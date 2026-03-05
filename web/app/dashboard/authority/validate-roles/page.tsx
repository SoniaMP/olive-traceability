"use client";

import { useState } from "react";
import { PublicKey } from "@solana/web3.js";
import { useWallet } from "@solana/wallet-adapter-react";
import { useProgram } from "@/lib/context/ProgramProvider";
import { usePendingRoles } from "@/lib/hooks/usePendingRoles";
import { useValidatedRoles } from "@/lib/hooks/useValidatedRoles";
import { validateRole } from "@/lib/solana/instructions";
import { formatAddress, formatRole } from "@/lib/utils/format";
import {
  Loader2, CheckCircle, Sprout, Factory, Store, Users, User,
  ClipboardList, RefreshCw, Sparkles,
} from "lucide-react";
import { LucideIcon } from "lucide-react";

export default function ValidateRolesPage() {
  const { publicKey } = useWallet();
  const { program } = useProgram();
  const { pendingRoles, loading: pendingLoading, error: pendingError, refetch: refetchPending } = usePendingRoles();
  const { validatedRoles, loading: validatedLoading, error: validatedError, refetch: refetchValidated } = useValidatedRoles();

  const [tab, setTab] = useState<"pending" | "validated">("pending");
  const [validatingWallet, setValidatingWallet] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleValidate = async (walletFullStr: string) => {
    if (!publicKey || !program) return;
    setValidatingWallet(walletFullStr);
    setValidationError(null);
    try {
      await validateRole(program, publicKey, new PublicKey(walletFullStr));
      await refetchPending();
      await refetchValidated();
    } catch (err) {
      setValidationError(err instanceof Error ? err.message : "Failed to validate role");
    } finally {
      setValidatingWallet(null);
    }
  };

  const handleRefresh = async () => {
    await refetchPending();
    await refetchValidated();
  };

  const loading = pendingLoading || validatedLoading;
  const error = pendingError || validatedError;

  const getRoleIcon = (role: string): LucideIcon => {
    const iconMap: Record<string, LucideIcon> = {
      producer: Sprout, factory: Factory, retailer: Store, consumer: Users,
    };
    return iconMap[role] || User;
  };

  if (loading && pendingRoles.length === 0 && validatedRoles.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader2 className="h-8 w-8 text-olive-600 animate-spin mx-auto mb-4" />
          <p className="text-lg text-olive-500">Loading roles...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="bg-olive-50 border-b border-cream-200 py-8 px-4 mb-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between">
            <div>
              <CheckCircle className="h-8 w-8 mb-4 text-olive-500" />
              <h1 className="text-2xl font-semibold mb-4">Validate Roles</h1>
              <p className="text-xl text-olive-500">Review and approve user role requests to grant network access</p>
            </div>
            <button
              onClick={handleRefresh}
              disabled={loading}
              className="bg-white text-olive-800 font-medium py-3 px-6 rounded-lg hover:border-olive-300 transition disabled:opacity-50 flex items-center gap-2"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
              {loading ? "Loading..." : "Refresh"}
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 pb-8">
        {error && <div className="bg-red-50 border border-red-200 text-red-800 px-6 py-4 rounded-lg mb-8 font-semibold">Error: {error}</div>}
        {validationError && <div className="bg-red-50 border border-red-200 text-red-800 px-6 py-4 rounded-lg mb-8 font-semibold">Validation Error: {validationError}</div>}

        <div className="mb-8 border-b border-cream-200">
          <div className="flex gap-8">
            <button onClick={() => setTab("pending")}
              className={`px-6 py-4 font-bold text-lg transition flex items-center gap-2 ${tab === "pending" ? "border-b-2 border-olive-500 text-olive-800" : "text-olive-400 hover:text-olive-600"}`}>
              <ClipboardList className="h-5 w-5" /> Pending Requests ({pendingRoles.length})
            </button>
            <button onClick={() => setTab("validated")}
              className={`px-6 py-4 font-bold text-lg transition flex items-center gap-2 ${tab === "validated" ? "border-b-2 border-olive-500 text-olive-800" : "text-olive-400 hover:text-olive-600"}`}>
              <CheckCircle className="h-5 w-5" /> Validated Roles ({validatedRoles.length})
            </button>
          </div>
        </div>

      {tab === "pending" && (
        <div>
          {pendingRoles.length === 0 ? (
            <div className="bg-white border border-cream-200 rounded-lg p-8 text-center">
              <Sparkles className="h-8 w-8 text-gold-400 mx-auto mb-4" />
              <h3 className="text-base font-semibold text-olive-800 mb-2">All Caught Up!</h3>
              <p className="text-olive-500 font-medium">There are no pending role requests at the moment.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {pendingRoles.map((request) => {
                const RoleIcon = getRoleIcon(request.requestedRole);
                return (
                  <div key={request.pda} className="bg-white border border-cream-200 rounded-lg p-4 hover:border-olive-300 transition">
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex items-start gap-4">
                        <RoleIcon className="h-8 w-8 text-olive-600 mt-1" />
                        <div>
                          <div className="text-sm font-semibold text-olive-500 mb-1">Wallet Address</div>
                          <div className="font-semibold text-olive-800 text-lg">{request.wallet}</div>
                          <div className="text-xs text-olive-400 mt-2">{request.walletFull}</div>
                        </div>
                      </div>
                      <button
                        onClick={() => handleValidate(request.walletFull)}
                        disabled={validatingWallet !== null}
                        className="bg-olive-600 hover:bg-olive-700 disabled:bg-gray-400 text-white font-medium py-3 px-6 rounded-lg transition flex items-center gap-2"
                      >
                        {validatingWallet === request.walletFull ? (
                          <><Loader2 className="h-4 w-4 animate-spin" /> Validating...</>
                        ) : (
                          <><CheckCircle className="h-4 w-4" /> Approve</>
                        )}
                      </button>
                    </div>
                    <div className="border-t border-cream-200 pt-4">
                      <p className="text-sm text-olive-400 mb-1">Requesting Role:</p>
                      <p className="text-sm font-semibold text-olive-800 flex items-center gap-2">
                        <RoleIcon className="h-5 w-5 text-olive-600" /> {formatRole(request.requestedRole)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {tab === "validated" && (
        <div>
          {validatedRoles.length === 0 ? (
            <div className="bg-white border border-cream-200 rounded-lg p-8 text-center">
              <User className="h-8 w-8 text-olive-300 mx-auto mb-4" />
              <h3 className="text-base font-semibold text-olive-800 mb-2">No Validated Roles Yet</h3>
              <p className="text-olive-500 font-medium">Start by approving pending role requests above.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {validatedRoles.map((role) => {
                const RoleIcon = getRoleIcon(role.role);
                return (
                  <div key={role.pda} className="bg-white border border-cream-200 rounded-lg p-4 hover:border-olive-300 transition">
                    <div className="flex justify-between items-start">
                      <div className="flex items-start gap-4">
                        <RoleIcon className="h-8 w-8 text-olive-600 mt-1" />
                        <div>
                          <div className="text-sm font-semibold text-olive-500 mb-1">Wallet Address</div>
                          <div className="font-semibold text-olive-800 text-lg">{role.wallet}</div>
                          <div className="text-xs text-olive-400 mt-2">{role.walletFull}</div>
                          <div className="text-xs text-olive-400 mt-1">PDA: {formatAddress(role.pda)}</div>
                        </div>
                      </div>
                      <div className="text-center">
                        <div className="px-4 py-2 bg-olive-100 text-olive-800 font-bold rounded-lg border border-olive-300">
                          <CheckCircle className="h-5 w-5 inline" />
                        </div>
                        <p className="text-xs font-semibold text-olive-500 mt-2">Validated</p>
                      </div>
                    </div>
                    <div className="border-t border-cream-200 mt-4 pt-4">
                      <p className="text-sm text-olive-400 mb-1">Approved Role:</p>
                      <p className="text-sm font-semibold text-olive-800 flex items-center gap-2">
                        <RoleIcon className="h-5 w-5 text-olive-600" /> {formatRole(role.role)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
      </div>
    </div>
  );
}
