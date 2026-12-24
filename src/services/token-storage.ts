import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

import type { User } from '@/types/auth';

const TOKEN_KEY = 'secret_santa_auth_token';
const USER_KEY = 'secret_santa_auth_user';

async function getItem(key: string): Promise<string | null> {
  if (Platform.OS === 'web') {
    try {
      return typeof localStorage !== 'undefined' ? localStorage.getItem(key) : null;
    } catch {
      return null;
    }
  }
  return SecureStore.getItemAsync(key);
}

async function setItem(key: string, value: string): Promise<void> {
  if (Platform.OS === 'web') {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(key, value);
      }
    } catch {
      // Ignore storage errors in restricted web contexts
    }
    return;
  }
  await SecureStore.setItemAsync(key, value);
}

async function deleteItem(key: string): Promise<void> {
  if (Platform.OS === 'web') {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.removeItem(key);
      }
    } catch {
      // Ignore storage errors in restricted web contexts
    }
    return;
  }
  await SecureStore.deleteItemAsync(key);
}

/**
 * Persistent auth storage (equivalent to Android DataStore for tokens).
 * Uses expo-secure-store on iOS/Android and localStorage on Web.
 */
export const tokenStorage = {
  getToken: () => getItem(TOKEN_KEY),
  setToken: (token: string) => setItem(TOKEN_KEY, token),
  clearToken: () => deleteItem(TOKEN_KEY),

  async getUser(): Promise<User | null> {
    const raw = await getItem(USER_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as User;
    } catch {
      return null;
    }
  },
  setUser: (user: User) => setItem(USER_KEY, JSON.stringify(user)),
  clearUser: () => deleteItem(USER_KEY),

  async clearAll(): Promise<void> {
    await Promise.all([deleteItem(TOKEN_KEY), deleteItem(USER_KEY)]);
  },
};
