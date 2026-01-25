import { apiClient } from '../utils/api-client';
import type { User } from '@dindin/shared';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
}

// Resposta da API (sem ApiResponse wrapper) - segue padrão do web
export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface FirebaseLoginData {
  idToken: string;
}

/**
 * Login user
 */
export async function login(credentials: LoginCredentials): Promise<AuthResponse> {
  const response = await apiClient.post<AuthResponse>('/auth/login', credentials);
  return response.data;
}

/**
 * Login with Firebase (Google, Apple, etc)
 */
export async function firebaseLogin(data: FirebaseLoginData): Promise<AuthResponse> {
  const response = await apiClient.post<AuthResponse>('/auth/firebase', data);
  return response.data;
}

/**
 * Register new user
 */
export async function register(data: RegisterData): Promise<AuthResponse> {
  const response = await apiClient.post<AuthResponse>('/auth/register', data);
  return response.data;
}

/**
 * Get current user (matches web API)
 */
export async function getMe(): Promise<User> {
  const response = await apiClient.get<User>('/auth/me');
  return response.data;
}

/**
 * Logout (server-side logout)
 */
export async function logout(): Promise<void> {
  try {
    await apiClient.post('/auth/logout', {});
  } catch (error) {
    // Ignore errors, token might be expired
  }
}
