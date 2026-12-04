import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { PlatformUser } from '@tenantos/shared-types';
import { tenantosApi } from '@/services/tenantosApi';

interface AuthContextValue {
  user: PlatformUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setSession: (user: PlatformUser, accessToken: string) => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<PlatformUser | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(() =>
    Boolean(localStorage.getItem('tenantos_access_token')),
  );

  useEffect(() => {
    const token = localStorage.getItem('tenantos_access_token');
    if (!token) {
      setIsLoading(false);
      return;
    }

    tenantosApi
      .getCurrentUser()
      .then((res) => {
        if (res.data.data) setUser(res.data.data);
      })
      .catch(() => {
        localStorage.removeItem('tenantos_access_token');
        setUser(null);
      })
      .finally(() => setIsLoading(false));
  }, []);

  const setSession = (nextUser: PlatformUser, accessToken: string) => {
    localStorage.setItem('tenantos_access_token', accessToken);
    setUser(nextUser);
  };

  const logout = async () => {
    try {
      await tenantosApi.logout();
    } catch {
      // Clear local session even if backend is offline
    } finally {
      localStorage.removeItem('tenantos_access_token');
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, isAuthenticated: Boolean(user), isLoading, setSession, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
