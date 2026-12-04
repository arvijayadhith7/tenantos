import { createContext, useContext, useState, type ReactNode } from 'react';
import type { TenantSummary, WorkspaceMembership } from '@tenantos/shared-types';

interface TenantContextValue {
  activeTenant: TenantSummary | null;
  workspaces: WorkspaceMembership[];
  setActiveTenant: (tenant: TenantSummary | null) => void;
  setWorkspaces: (workspaces: WorkspaceMembership[]) => void;
}

const TenantContext = createContext<TenantContextValue | undefined>(undefined);

export function TenantProvider({ children }: { children: ReactNode }) {
  const [activeTenant, setActiveTenant] = useState<TenantSummary | null>(null);
  const [workspaces, setWorkspaces] = useState<WorkspaceMembership[]>([]);

  return (
    <TenantContext.Provider
      value={{ activeTenant, workspaces, setActiveTenant, setWorkspaces }}
    >
      {children}
    </TenantContext.Provider>
  );
}

export function useTenant(): TenantContextValue {
  const ctx = useContext(TenantContext);
  if (!ctx) throw new Error('useTenant must be used inside TenantProvider');
  return ctx;
}
