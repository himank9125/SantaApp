/**
 * Centralized environment config (equivalent to Android BuildConfig).
 * Reads EXPO_PUBLIC_* variables at bundle time.
 */
const DEFAULT_BASE_URL = 'http://localhost:5002';

export const Env = {
  API_BASE_URL: (process.env.EXPO_PUBLIC_API_BASE_URL ?? DEFAULT_BASE_URL).replace(/\/+$/, ''),
} as const;
