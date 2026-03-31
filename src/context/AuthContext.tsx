import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import type { User, Settings } from '@/types';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<{ success: boolean; message?: string }>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check for saved session on mount
  useEffect(() => {
    const savedUser = localStorage.getItem('pos_user');
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (e) {
        localStorage.removeItem('pos_user');
      }
    }
    setIsLoading(false);
  }, []);

  const login = useCallback(async (username: string, password: string) => {
    try {
      const result = await window.electronAPI.login({ username, password });
      
      if (result.success && result.user) {
        setUser(result.user);
        localStorage.setItem('pos_user', JSON.stringify(result.user));
        return { success: true };
      }
      
      return { success: false, message: result.message || 'Login failed' };
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, message: 'An error occurred during login' };
    }
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem('pos_user');
  }, []);

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

// Extend Window interface for Electron API
declare global {
  interface Window {
    electronAPI: {
      login: (credentials: { username: string; password: string }) => Promise<{ success: boolean; user?: User; message?: string }>;
      settings: {
        get: () => Promise<Settings>;
        update: (settings: Partial<Settings>) => Promise<Settings>;
      };
      db: {
        getAll: () => Promise<any>;
        deleteAll: () => Promise<{ success: boolean }>;
        deleteTransaction: (transactionId: number) => Promise<{ success: boolean; restoredItems?: any[] }>;
        getUsers: () => Promise<any>;
        addUser: (user: any) => Promise<any>;
        updateUser: (user: any) => Promise<any>;
        deleteUser: (userId: number) => Promise<any>;
        getProducts: () => Promise<any>;
        addProduct: (data: any) => Promise<any>;
        updateProduct: (data: any) => Promise<any>;
        deleteProduct: (productId: number) => Promise<any>;
        addTransaction: (data: any) => Promise<any>;
        getTransactions: () => Promise<any>;
        backup: () => Promise<any>;
        restore: () => Promise<any>;
      };
      image: {
        save: (data: any) => Promise<any>;
      };
      export: {
        excel: (data: any) => Promise<any>;
      };
      printReceipt: (html: string) => Promise<{ success: boolean }>;
    };
  }
}
