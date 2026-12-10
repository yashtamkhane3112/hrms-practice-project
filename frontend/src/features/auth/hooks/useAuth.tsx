import { useState, useEffect, useCallback, ReactNode, createContext, useContext } from 'react';
import { api, setAccessToken } from '@services/api';
import { User, AuthResponse, ApiResponse } from '@shared/types/common';
import toast from 'react-hot-toast';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (credentials: { email: string; password: string }) => Promise<User>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const pathname = typeof window !== 'undefined' ? window.location.pathname : '/';

  const refreshUser = useCallback(async () => {
    try {
      const response = await api.get<ApiResponse<AuthResponse>>('/auth/me');
      setUser(response.data.data.user);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!pathname.startsWith('/app') && !pathname.startsWith('/lab')) {
      setLoading(false);
      return;
    }
    refreshUser();
  }, [refreshUser]);

  const login = async (credentials: { email: string; password: string }) => {
    const response = await api.post<ApiResponse<AuthResponse>>('/auth/login', credentials);
    const { user: loggedInUser, accessToken } = response.data.data;
    setAccessToken(accessToken);
    setUser(loggedInUser);
    toast.success(`Welcome back, ${loggedInUser.name}!`);
    return loggedInUser;
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
      toast.success('Logged out successfully');
    } catch {
      toast.error('Logout failed, but session cleared locally');
    } finally {
      setAccessToken(null);
      setUser(null);
    }
  };

  const value: AuthContextType = { user, loading, login, logout, refreshUser };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export { AuthContext };
