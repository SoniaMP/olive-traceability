"use client";

import React, { createContext, useContext, ReactNode } from "react";
import { useRole } from "@/lib/hooks/useRole";

interface RoleContextType {
  role: string | null;
  hasPendingRequest: boolean;
  pendingRole: string | null;
  isAuthority: boolean;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

const RoleContext = createContext<RoleContextType | null>(null);

export function RoleProvider({ children }: { children: ReactNode }) {
  const roleData = useRole();

  return (
    <RoleContext.Provider value={roleData}>{children}</RoleContext.Provider>
  );
}

export function useCachedRole(): RoleContextType {
  const context = useContext(RoleContext);
  if (!context) {
    throw new Error("useCachedRole must be used within RoleProvider");
  }
  return context;
}
