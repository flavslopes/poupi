import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Camada fina sobre o AsyncStorage.
 * Todo o app é offline-first: nada sai do aparelho.
 * Quando existir back-end, basta trocar esta camada.
 */
export const StorageKeys = {
  users: '@poupi/users',
  session: '@poupi/session',
  transactions: (userId: string) => `@poupi/transactions/${userId}`,
  goals: (userId: string) => `@poupi/goals/${userId}`,
  recurringBills: (userId: string) => `@poupi/recurring_bills/${userId}`,
} as const;

export async function readJSON<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (raw == null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export async function writeJSON<T>(key: string, value: T): Promise<void> {
  await AsyncStorage.setItem(key, JSON.stringify(value));
}

export async function remove(key: string): Promise<void> {
  await AsyncStorage.removeItem(key);
}
