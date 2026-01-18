import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEYS = {
  TOKEN: '@dindin:token',
  USER: '@dindin:user',
  THEME: '@dindin:theme',
  OFFLINE_QUEUE: '@dindin:offline_queue',
} as const;

/**
 * Save auth token
 */
export async function saveToken(token: string): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.TOKEN, token);
}

/**
 * Get auth token
 */
export async function getToken(): Promise<string | null> {
  return AsyncStorage.getItem(STORAGE_KEYS.TOKEN);
}

/**
 * Remove auth token
 */
export async function removeToken(): Promise<void> {
  await AsyncStorage.removeItem(STORAGE_KEYS.TOKEN);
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
