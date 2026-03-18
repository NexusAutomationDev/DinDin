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
import { signInWithGoogle, signInWithApple, signOut as firebaseSignOut } from "@/lib/firebase";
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

  // Carrega usuario ao iniciar
  useEffect(() => {
    async function loadUser() {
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
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const userData = await authService.login({ email, password });
    setUser(userData);
    // Redirect handled by the page
  }, []);

  const loginWithGoogle = useCallback(async () => {
    try {
      console.log("[AuthProvider] Iniciando signInWithGoogle...");
      const { idToken } = await signInWithGoogle();
      console.log("[AuthProvider] ID Token obtido, enviando para backend...");
      const userData = await authService.firebaseLogin({ idToken });
      console.log("[AuthProvider] Login bem-sucedido, user:", userData);
      setUser(userData);
      // Redirect handled by the page
    } catch (error) {
      console.error("[AuthProvider] Erro no loginWithGoogle:", error);
      throw error;
    }
  }, []);

  const loginWithApple = useCallback(async () => {
    const { idToken } = await signInWithApple();
    const userData = await authService.firebaseLogin({ idToken });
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
