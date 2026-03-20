'use client';

import React, { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';
import { User, LoginCredentials, RegisterCredentials } from '@/types';
import { ApiError, getToken } from '@/lib/api/client';
import * as authService from '@/lib/api/services/authService';
import { toast } from 'sonner';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: LoginCredentials) => Promise<boolean>;
  register: (credentials: RegisterCredentials) => Promise<boolean>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Sayfa yuklendiginde oturumu geri yukle
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const token = getToken();
      const stored = localStorage.getItem('chainstock_user');
      if (token && stored) {
        try {
          setUser(JSON.parse(stored));
        } catch {
          localStorage.removeItem('chainstock_user');
          localStorage.removeItem('chainstock_token');
        }
      }
    }
    setIsLoading(false);
  }, []);

  const login = useCallback(async (credentials: LoginCredentials): Promise<boolean> => {
    setIsLoading(true);
    try {
      const result = await authService.login(credentials);
      if (result.success && result.data) {
        setUser(result.data.user);
        toast.success('Hosgeldiniz!');
        return true;
      }
      toast.error(result.message || 'Giris basarisiz');
      return false;
    } catch (error) {
      if (error instanceof ApiError) {
        toast.error(error.message);
      } else {
        toast.error('Giris sirasinda bir hata olustu. Lutfen tekrar deneyin.');
      }
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const register = useCallback(async (credentials: RegisterCredentials): Promise<boolean> => {
    setIsLoading(true);
    try {
      const result = await authService.register(credentials);
      if (result.success && result.data) {
        setUser(result.data.user);
        toast.success('Hesabiniz basariyla olusturuldu!');
        return true;
      }
      toast.error(result.message || 'Kayit basarisiz');
      return false;
    } catch (error) {
      if (error instanceof ApiError) {
        toast.error(error.message);
      } else {
        toast.error('Kayit sirasinda bir hata olustu. Lutfen tekrar deneyin.');
      }
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    authService.logout();
    setUser(null);
    toast.info('Cikis yapildi');
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, isAuthenticated: !!user, isLoading, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
}
