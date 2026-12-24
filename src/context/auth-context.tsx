import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { authService } from '@/services/auth-service';
import { tokenStorage } from '@/services/token-storage';
import type { LoginRequest, RegisterRequest, User } from '@/types/auth';

interface AuthContextValue {
  user: User | null;
  token: string | null;
  isHydrating: boolean;
  isAuthenticated: boolean;
  login: (payload: LoginRequest) => Promise<void>;
  register: (payload: RegisterRequest) => Promise<void>;
  updateLocalUser: (patch: Partial<User>) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isHydrating, setIsHydrating] = useState(true);

  useEffect(() => {
    let mounted = true;
    async function hydrate() {
      try {
        const [storedToken, storedUser] = await Promise.all([
          tokenStorage.getToken(),
          tokenStorage.getUser(),
        ]);
        if (mounted && storedToken && storedUser) {
          setToken(storedToken);
          setUser(storedUser);
        }
      } finally {
        if (mounted) {
          setIsHydrating(false);
        }
      }
    }
    hydrate();
    return () => {
      mounted = false;
    };
  }, []);

  const persistSession = useCallback(async (newToken: string, newUser: User) => {
    await Promise.all([tokenStorage.setToken(newToken), tokenStorage.setUser(newUser)]);
    setToken(newToken);
    setUser(newUser);
  }, []);

  const login = useCallback(
    async (payload: LoginRequest) => {
      const response = await authService.login(payload);
      await persistSession(response.token, response.user);
    },
    [persistSession]
  );

  const register = useCallback(
    async (payload: RegisterRequest) => {
      const response = await authService.register(payload);
      await persistSession(response.token, response.user);
    },
    [persistSession]
  );

  const updateLocalUser = useCallback(
    async (patch: Partial<User>) => {
      if (!user) return;
      const updated = { ...user, ...patch };
      setUser(updated);
      await tokenStorage.setUser(updated);
    },
    [user]
  );

  const logout = useCallback(async () => {
    await tokenStorage.clearAll();
    setToken(null);
    setUser(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      isHydrating,
      isAuthenticated: Boolean(token && user),
      login,
      register,
      updateLocalUser,
      logout,
    }),
    [user, token, isHydrating, login, register, updateLocalUser, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
