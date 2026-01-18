import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useRouter, useSegments } from 'expo-router';
import type { User } from '@dindin/shared';
import * as authApi from '../api/auth';
import * as storage from '../utils/storage';

interface AuthContextData {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextData>({} as AuthContextData);

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const segments = useSegments();

  // Load user from storage on mount
  useEffect(() => {
    loadStoredUser();
  }, []);

  // Handle navigation based on auth state
  useEffect(() => {
    if (isLoading) return;

    const inAuthGroup = segments[0] === '(auth)';

    if (!user && !inAuthGroup) {
      // Redirect to login if not authenticated
      router.replace('/(auth)/login');
    } else if (user && inAuthGroup) {
      // Redirect to dashboard if authenticated
      router.replace('/(dashboard)');
    }
  }, [user, segments, isLoading]);

  async function loadStoredUser() {
    try {
      const [storedUser, token] = await Promise.all([
        storage.getUser(),
        storage.getToken(),
      ]);

      if (storedUser && token) {
        setUser(storedUser);
      }
    } catch (error) {
      console.error('Error loading stored user:', error);
    } finally {
      setIsLoading(false);
    }
  }

  async function login(email: string, password: string) {
    try {
      const { user: userData, access_token } = await authApi.login({ email, password });

      // Save to storage
      await Promise.all([
        storage.saveToken(access_token),
        storage.saveUser(userData),
      ]);

      setUser(userData);
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  }

  async function register(name: string, email: string, password: string) {
    try {
      const { user: userData, access_token } = await authApi.register({ name, email, password });

      // Save to storage
      await Promise.all([
        storage.saveToken(access_token),
        storage.saveUser(userData),
      ]);

      setUser(userData);
    } catch (error) {
      console.error('Register error:', error);
      throw error;
    }
  }

  async function logout() {
    try {
      // Clear storage
      await Promise.all([
        storage.removeToken(),
        storage.removeUser(),
      ]);

      setUser(null);
      router.replace('/(auth)/login');
    } catch (error) {
      console.error('Logout error:', error);
      throw error;
    }
  }

  const value: AuthContextData = {
    user,
    isLoading,
    isAuthenticated: !!user,
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
