import { createMMKV } from "react-native-mmkv";

import { logger } from "./logger";

/**
 * App-wide MMKV instance for one-off key/value data (see `StorageKeys`).
 * Observables persist through Legend State's MMKV plugin instead.
 */
export const storage = createMMKV();

/**
 * Keys written to `storage`. Add one here before reading or writing it.
 */
export const StorageKeys = {
  // Read by initializeI18n; written by setAppLanguage in src/i18n
  LANGUAGE: "language",
} as const;

export type StorageKey = (typeof StorageKeys)[keyof typeof StorageKeys];

/** Reads and parses a JSON value; `null` when missing or unparsable. */
export function getJSON<T>(key: StorageKey): T | null {
  const value = storage.getString(key);
  if (value === undefined) {
    return null;
  }
  try {
    return JSON.parse(value) as T;
  } catch (error: unknown) {
    logger.warn(`Ignoring unparsable JSON in storage key "${key}":`, error);
    return null;
  }
}

/** Serializes and writes a JSON value. */
export function setJSON(key: StorageKey, value: unknown): void {
  storage.set(key, JSON.stringify(value));
}
