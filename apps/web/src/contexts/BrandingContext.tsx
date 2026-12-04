import { createContext, useContext, useState, type ReactNode } from 'react';

export interface BrandingConfig {
  displayName: string;
  primaryColor: string;
  accentColor: string;
  logoUrl?: string;
}

interface BrandingContextValue {
  branding: BrandingConfig;
  setBranding: (config: BrandingConfig) => void;
}

const defaultBranding: BrandingConfig = {
  displayName: 'TenantOS',
  primaryColor: '#0f172a',
  accentColor: '#2563eb',
};

const BrandingContext = createContext<BrandingContextValue | undefined>(undefined);

export function BrandingProvider({ children }: { children: ReactNode }) {
  const [branding, setBranding] = useState<BrandingConfig>(defaultBranding);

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
