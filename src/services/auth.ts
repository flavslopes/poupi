import * as Crypto from 'expo-crypto';

import { StorageKeys, readJSON, remove, writeJSON } from '@/services/storage';
import type { User } from '@/types';
import { createId } from '@/utils/id';

/**
 * Autenticação local (sem servidor).
 * A senha nunca é guardada em texto puro: salvamos o hash SHA-256 com sal.
 * Para produção, troque este módulo por chamadas ao seu back-end.
 */
interface StoredUser extends User {
  passwordHash: string;
  salt: string;
}

export class AuthError extends Error {}

async function hashPassword(password: string, salt: string): Promise<string> {
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `${salt}:${password}`);
}

function publicUser({ passwordHash, salt, ...user }: StoredUser): User {
  return user;
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

async function getUsers(): Promise<StoredUser[]> {
  return readJSON<StoredUser[]>(StorageKeys.users, []);
}

export async function signUp(input: {
  name: string;
  email: string;
  password: string;
  monthlyIncome?: number;
}): Promise<User> {
  const email = normalizeEmail(input.email);
  const users = await getUsers();

  if (users.some((user) => user.email === email)) {
    throw new AuthError('Este e-mail já está cadastrado. Faça login.');
  }

  const salt = createId('s');
  const stored: StoredUser = {
    id: createId('u'),
    name: input.name.trim(),
    email,
    monthlyIncome: input.monthlyIncome,
    createdAt: new Date().toISOString(),
    salt,
    passwordHash: await hashPassword(input.password, salt),
  };

  await writeJSON(StorageKeys.users, [...users, stored]);
  await writeJSON(StorageKeys.session, stored.id);
  return publicUser(stored);
}

export async function signIn(email: string, password: string): Promise<User> {
  const users = await getUsers();
  const found = users.find((user) => user.email === normalizeEmail(email));
  if (!found) throw new AuthError('Não encontramos uma conta com este e-mail.');

  const hash = await hashPassword(password, found.salt);
  if (hash !== found.passwordHash) throw new AuthError('Senha incorreta. Tente de novo.');

  await writeJSON(StorageKeys.session, found.id);
  return publicUser(found);
}

export async function signOut(): Promise<void> {
  await remove(StorageKeys.session);
}

export async function restoreSession(): Promise<User | null> {
  const userId = await readJSON<string | null>(StorageKeys.session, null);
  if (!userId) return null;
  const users = await getUsers();
  const found = users.find((user) => user.id === userId);
  return found ? publicUser(found) : null;
}

export async function updateProfile(
  userId: string,
  patch: Partial<Pick<User, 'name' | 'monthlyIncome'>>,
): Promise<User> {
  const users = await getUsers();
  const index = users.findIndex((user) => user.id === userId);
  if (index < 0) throw new AuthError('Usuário não encontrado.');

  const updated: StoredUser = { ...users[index], ...patch };
  users[index] = updated;
  await writeJSON(StorageKeys.users, users);
  return publicUser(updated);
}
