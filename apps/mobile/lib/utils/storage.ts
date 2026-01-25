import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEYS = {
  ACCESS_TOKEN: '@dindin:access_token',
  REFRESH_TOKEN: '@dindin:refresh_token',
  USER: '@dindin:user',
  THEME: '@dindin:theme',
  OFFLINE_QUEUE: '@dindin:offline_queue',
} as const;

/**
 * Save access token
 */
export async function saveAccessToken(token: string): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, token);
}

/**
 * Get access token
 */
export async function getAccessToken(): Promise<string | null> {
  return AsyncStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
}

/**
 * Remove access token
 */
export async function removeAccessToken(): Promise<void> {
  await AsyncStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
}

/**
 * Save refresh token
 */
export async function saveRefreshToken(token: string): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, token);
}

/**
 * Get refresh token
 */
export async function getRefreshToken(): Promise<string | null> {
  return AsyncStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);
}

/**
 * Remove refresh token
 */
export async function removeRefreshToken(): Promise<void> {
  await AsyncStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
}

/**
 * Save both tokens (convenience method)
 */
export async function saveTokens(accessToken: string, refreshToken: string): Promise<void> {
  await Promise.all([
    saveAccessToken(accessToken),
    saveRefreshToken(refreshToken),
  ]);
}

/**
 * Remove both tokens (convenience method)
 */
export async function removeTokens(): Promise<void> {
  await Promise.all([
    removeAccessToken(),
    removeRefreshToken(),
  ]);
}

// Legacy compatibility - mantém função antiga mas usa nova implementação
export async function saveToken(token: string): Promise<void> {
  await saveAccessToken(token);
}

export async function getToken(): Promise<string | null> {
  return getAccessToken();
}

export async function removeToken(): Promise<void> {
  await removeTokens();
}

/**
 * Save user data
 */
export async function saveUser(user: any): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
}

/**
 * Get user data
 */
export async function getUser(): Promise<any | null> {
  const data = await AsyncStorage.getItem(STORAGE_KEYS.USER);
  return data ? JSON.parse(data) : null;
}

/**
 * Remove user data
 */
export async function removeUser(): Promise<void> {
  await AsyncStorage.removeItem(STORAGE_KEYS.USER);
}

/**
 * Save theme preference
 */
export async function saveTheme(theme: 'light' | 'dark'): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.THEME, theme);
}

/**
 * Get theme preference
 */
export async function getTheme(): Promise<'light' | 'dark' | null> {
  const theme = await AsyncStorage.getItem(STORAGE_KEYS.THEME);
  return theme as 'light' | 'dark' | null;
}

/**
 * Save offline queue
 */
export async function saveOfflineQueue(queue: any[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.OFFLINE_QUEUE, JSON.stringify(queue));
}

/**
 * Get offline queue
 */
export async function getOfflineQueue(): Promise<any[]> {
  const data = await AsyncStorage.getItem(STORAGE_KEYS.OFFLINE_QUEUE);
  return data ? JSON.parse(data) : [];
}

/**
 * Clear offline queue
 */
export async function clearOfflineQueue(): Promise<void> {
  await AsyncStorage.removeItem(STORAGE_KEYS.OFFLINE_QUEUE);
}

/**
 * Clear all storage
 */
export async function clearAll(): Promise<void> {
  await AsyncStorage.clear();
}
