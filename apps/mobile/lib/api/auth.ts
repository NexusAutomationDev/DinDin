import { apiClient } from '../utils/api-client';
import type { User, ApiResponse } from '@dindin/shared';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  access_token: string;
  user: User;
}

/**
 * Login user
 */
export async function login(credentials: LoginCredentials): Promise<AuthResponse> {
  const response = await apiClient.post<ApiResponse<AuthResponse>>('/auth/login', credentials);
  return response.data.data!;
}

/**
 * Register new user
 */
export async function register(data: RegisterData): Promise<AuthResponse> {
  const response = await apiClient.post<ApiResponse<AuthResponse>>('/auth/register', data);
  return response.data.data!;
}

/**
 * Get current user profile
 */
export async function getProfile(): Promise<User> {
  const response = await apiClient.get<ApiResponse<User>>('/auth/profile');
  return response.data.data!;
}

/**
 * Get current user (alias for getProfile, matches web API)
 */
export async function getMe(): Promise<User> {
  return getProfile();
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
