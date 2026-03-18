import { api, auth } from "./api";
import type { User } from "@dindin/shared";

type AuthResponse = {
  user: User;
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
};

type LoginInput = {
  email: string;
  password: string;
};

type RegisterInput = {
  email: string;
  password: string;
  name: string;
};

type FirebaseLoginInput = {
  idToken: string;
};

export const authService = {
  async login(input: LoginInput): Promise<User> {
    const response = await api.post<AuthResponse>("/auth/login", input);
    auth.setTokens(response.accessToken, response.refreshToken);
    return response.user;
  },

  async register(input: RegisterInput): Promise<User> {
    const response = await api.post<AuthResponse>("/auth/register", input);
    auth.setTokens(response.accessToken, response.refreshToken);
    return response.user;
  },

  async firebaseLogin(input: FirebaseLoginInput): Promise<User> {
    console.log("[authService] Enviando ID token para backend...");
    try {
      const response = await api.post<AuthResponse>("/auth/firebase", input);
      console.log("[authService] Resposta recebida do backend:", {
        user: response.user,
        hasAccessToken: !!response.accessToken,
        hasRefreshToken: !!response.refreshToken,
      });
      auth.setTokens(response.accessToken, response.refreshToken);
      return response.user;
    } catch (error) {
      console.error("[authService] Erro ao fazer login com Firebase:", error);
      throw error;
    }
  },

  async logout(): Promise<void> {
    const refreshToken = auth.getRefreshToken();
    if (refreshToken) {
      try {
        await api.post("/auth/logout", { refreshToken });
      } catch {
        // Ignora erros no logout
      }
    }
    auth.clearTokens();
  },

  async getMe(): Promise<User> {
    return api.get<User>("/auth/me");
  },

  isAuthenticated(): boolean {
    return auth.isAuthenticated();
  },
};
