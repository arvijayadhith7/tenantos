import { createContext, useContext, useState, type ReactNode } from 'react';
import type { TenantBranding } from '@tenantos/shared-types';

interface BrandingContextValue {
  branding: TenantBranding;
  setBranding: (branding: TenantBranding) => void;
}

const defaultBranding: TenantBranding = {
  displayName: 'TenantOS',
  primaryColor: '#0f172a',
  accentColor: '#2563eb',
};

const BrandingContext = createContext<BrandingContextValue | undefined>(undefined);

export function BrandingProvider({ children }: { children: ReactNode }) {
  const [branding, setBranding] = useState<TenantBranding>(defaultBranding);
  return (
    <BrandingContext.Provider value={{ branding, setBranding }}>
      {children}
    </BrandingContext.Provider>
  );
}

export function useBranding(): BrandingContextValue {
  const ctx = useContext(BrandingContext);
  if (!ctx) throw new Error('useBranding must be used inside BrandingProvider');
  return ctx;
}
