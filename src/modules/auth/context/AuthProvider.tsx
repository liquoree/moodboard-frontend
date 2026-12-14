import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { clearAccessToken, getAccessToken, saveAccessToken } from '../../../shared/api/client.ts';
import type { User } from '../types/user.types.ts';
import { authApi } from '../api/auth.api.ts';
import type { LoginPayload, RegisterPayload } from '../types/auth.types.ts';

type AuthContextValue = {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (payload: LoginPayload) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState(getAccessToken);
  const queryClient = useQueryClient();
  const meQuery = useQuery({
    queryKey: ['auth', 'me', token],
    queryFn: authApi.me,
    enabled: Boolean(token),
    retry: false,
  });

  const acceptToken = useCallback((value: string) => {
    saveAccessToken(value);
    setToken(value);
  }, []);

  const login = useCallback(async (payload: LoginPayload) => {
    const response = await authApi.login(payload);
    acceptToken(response.access_token);
    await queryClient.invalidateQueries({ queryKey: ['auth', 'me'] });
  }, [acceptToken, queryClient]);

  const register = useCallback(async (payload: RegisterPayload) => {
    await authApi.register(payload);
    await login({ login: payload.email, password: payload.password });
  }, [login]);

  const logout = useCallback(() => {
    clearAccessToken();
    setToken(null);
    queryClient.clear();
  }, [queryClient]);

  const value = useMemo<AuthContextValue>(() => ({
    user: meQuery.data ?? null,
    isLoading: Boolean(token) && meQuery.isPending,
    isAuthenticated: Boolean(token) && Boolean(meQuery.data),
    login, register, logout,
  }), [token, meQuery.data, meQuery.isPending, login, register, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside AuthProvider');
  return value;
}
