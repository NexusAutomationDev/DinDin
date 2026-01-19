import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { useRouter, useSegments } from 'expo-router';
import type { User } from '@dindin/shared';
import * as authApi from '../api/auth';
import * as storage from '../utils/storage';
import { logger } from '../utils/logger';
import * as firebase from '../firebase';

interface AuthContextData {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  loginWithGoogle: (googleIdToken: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextData | null>(null);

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
      const [storedUser, accessToken] = await Promise.all([
        storage.getUser(),
        storage.getAccessToken(),
      ]);

      if (storedUser && accessToken) {
        setUser(storedUser);
        // Try to refresh user data from API
        try {
          const userData = await authApi.getMe();
          setUser(userData);
          await storage.saveUser(userData);
        } catch (error) {
          // If API fails, use stored user (might be offline)
          logger.warn('Failed to refresh user from API:', error);
        }
      }
    } catch (error) {
      logger.error('Error loading stored user:', error);
    } finally {
      setIsLoading(false);
    }
  }

  const login = useCallback(async (email: string, password: string) => {
    try {
      const { user: userData, accessToken, refreshToken } = await authApi.login({ email, password });

      // Save to storage
      await Promise.all([
        storage.saveTokens(accessToken, refreshToken),
        storage.saveUser(userData),
      ]);

      setUser(userData);
    } catch (error) {
      logger.error('Login error:', error);
      throw error;
    }
  }, []);

  const loginWithGoogle = useCallback(async (googleIdToken: string) => {
    try {
      // 1. Faz login no Firebase com o token do Google e obtém o ID token do Firebase
      const { idToken } = await firebase.signInWithGoogleToken(googleIdToken);

      // 2. Envia o ID token do Firebase para o backend
      const { user: userData, accessToken, refreshToken } = await authApi.firebaseLogin({ idToken });

      // 3. Save to storage
      await Promise.all([
        storage.saveTokens(accessToken, refreshToken),
        storage.saveUser(userData),
      ]);

      setUser(userData);
    } catch (error) {
      logger.error('Google login error:', error);
      throw error;
    }
  }, []);

  const register = useCallback(async (name: string, email: string, password: string) => {
    try {
      const { user: userData, accessToken, refreshToken } = await authApi.register({ name, email, password });

      // Save to storage
      await Promise.all([
        storage.saveTokens(accessToken, refreshToken),
        storage.saveUser(userData),
      ]);

      setUser(userData);
    } catch (error) {
      logger.error('Register error:', error);
      throw error;
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      // Try to call logout endpoint
      try {
        await authApi.logout();
        // Sign out from Firebase
        await firebase.signOut();
      } catch (error) {
        // Ignore logout API errors (token might be expired)
        logger.warn('Logout API call failed:', error);
      }

      // Clear storage
      await Promise.all([
        storage.removeTokens(),
        storage.removeUser(),
      ]);

      setUser(null);
      router.replace('/(auth)/login');
    } catch (error) {
      logger.error('Logout error:', error);
      throw error;
    }
  }, [router]);

  const refreshUser = useCallback(async () => {
    try {
      const userData = await authApi.getMe();
      setUser(userData);
      await storage.saveUser(userData);
    } catch (error) {
      logger.error('Failed to refresh user:', error);
    }
  }, []);

  const value: AuthContextData = {
    user,
    isLoading,
    isAuthenticated: !!user,
    login,
    loginWithGoogle,
    register,
    logout,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
