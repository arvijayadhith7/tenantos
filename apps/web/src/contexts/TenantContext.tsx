import { createContext, useContext, useState, type ReactNode } from 'react';
import type { TenantSummary } from '@tenantos/shared-types';

interface TenantContextValue {
  activeTenant: TenantSummary | null;
  setActiveTenant: (tenant: TenantSummary | null) => void;
}

const TenantContext = createContext<TenantContextValue | undefined>(undefined);

export function TenantProvider({ children }: { children: ReactNode }) {
  const [activeTenant, setActiveTenant] = useState<TenantSummary | null>(null);

  return (
    <TenantContext.Provider value={{ activeTenant, setActiveTenant }}>
      {children}
    </TenantContext.Provider>
  );
}

export function useTenant(): TenantContextValue {
  const ctx = useContext(TenantContext);
  if (!ctx) throw new Error('useTenant must be used inside TenantProvider');
  return ctx;
}
