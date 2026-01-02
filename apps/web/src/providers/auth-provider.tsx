"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { authService, auth } from "@/services";
import { signInWithGoogle, signInWithApple, signOut as firebaseSignOut, handleRedirectResult } from "@/lib/firebase";
import type { User } from "@dindin/shared";

type AuthContextType = {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  loginWithApple: () => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  // Carrega usuario ao iniciar (e processa redirect do OAuth se houver)
  useEffect(() => {
    async function loadUser() {
      // Verifica se há resultado de redirect pendente (OAuth mobile/Safari)
      try {
        const redirectResult = await handleRedirectResult();
        if (redirectResult) {
          const userData = await authService.firebaseLogin({ idToken: redirectResult.idToken });
          setUser(userData);
          setIsLoading(false);
          router.push("/dashboard");
          return;
        }
      } catch (error) {
        console.error("Erro ao processar redirect OAuth:", error);
      }

      if (!auth.isAuthenticated()) {
        setIsLoading(false);
        return;
      }

      try {
        const userData = await authService.getMe();
        setUser(userData);
      } catch {
        auth.clearTokens();
      } finally {
        setIsLoading(false);
      }
    }

    loadUser();
  }, [router]);

  const login = useCallback(async (email: string, password: string) => {
    const userData = await authService.login({ email, password });
    setUser(userData);
    // Redirect handled by the page
  }, []);

  const loginWithGoogle = useCallback(async () => {
    const result = await signInWithGoogle();
    // Se null, é redirect (mobile/Safari) - a página vai recarregar
    if (!result) return;
    const userData = await authService.firebaseLogin({ idToken: result.idToken });
    setUser(userData);
    // Redirect handled by the page
  }, []);

  const loginWithApple = useCallback(async () => {
    const result = await signInWithApple();
    // Se null, é redirect (mobile/Safari) - a página vai recarregar
    if (!result) return;
    const userData = await authService.firebaseLogin({ idToken: result.idToken });
    setUser(userData);
    // Redirect handled by the page
  }, []);

  const register = useCallback(async (email: string, password: string, name: string) => {
    const userData = await authService.register({ email, password, name });
    setUser(userData);
    // Redirect handled by the page
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
      if (typeof window !== "undefined") {
        await firebaseSignOut();
      }
    } catch {
      // Ignora erro de logout (token pode ja ter expirado)
    }
    auth.clearTokens();
    setUser(null);
    router.push("/login");
  }, [router]);

  const refreshUser = useCallback(async () => {
    try {
      const userData = await authService.getMe();
      setUser(userData);
    } catch {
      // Ignora erro
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        loginWithGoogle,
        loginWithApple,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
