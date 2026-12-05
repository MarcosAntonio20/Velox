/**
 * VELOX — Acesso ao storage de contas (seed automático a partir do mockData).
 *
 * Único lugar que conhece as chaves do localStorage de usuários, endereços,
 * credenciais e sessões. Os pedidos ficam isolados em `orderRules.ts`.
 */

import { userAddresses as seedAddresses, users as seedUsers } from '../../data/mockData';
import type { User, UserAddress } from '../../types';
import {
  STORAGE_KEYS,
  STORAGE_PREFIX,
  readStorage,
  removeStorage,
  writeStorage,
} from '../storage';
import { hashPassword } from './passwordHash';
import type { StoredSession, UserCredential } from './types';

const DEMO_ADMIN_PASSWORD = 'admin123';
const DEMO_CUSTOMER_PASSWORD = 'velox123';

export const loadUsers = (): User[] => readStorage<User[]>(STORAGE_KEYS.users, () => seedUsers);
export const saveUsers = (value: User[]): void => writeStorage(STORAGE_KEYS.users, value);

export const loadAddresses = (): UserAddress[] =>
  readStorage<UserAddress[]>(STORAGE_KEYS.addresses, () => seedAddresses);
export const saveAddresses = (value: UserAddress[]): void =>
  writeStorage(STORAGE_KEYS.addresses, value);

export const loadCredentials = (): UserCredential[] =>
  readStorage<UserCredential[]>(STORAGE_KEYS.credentials, () =>
    seedUsers.map((user) => ({
      userId: user.id,
      passwordHash: hashPassword(
        user.role === 'admin' ? DEMO_ADMIN_PASSWORD : DEMO_CUSTOMER_PASSWORD,
      ),
    })),
  );
export const saveCredentials = (value: UserCredential[]): void =>
  writeStorage(STORAGE_KEYS.credentials, value);

/**
 * Cliente e administrador têm sessões SEPARADAS (chaves diferentes do localStorage).
 * Assim, entrar no painel admin não "loga" o navegador como cliente na loja, e vice-versa.
 */
const ADMIN_SESSION_KEY = `${STORAGE_PREFIX}admin-session`;

const getSessionKey = (role: User['role']): string =>
  role === 'admin' ? ADMIN_SESSION_KEY : STORAGE_KEYS.session;

export const loadSession = (role: User['role']): StoredSession | null =>
  readStorage<StoredSession | null>(getSessionKey(role), () => null);
export const saveSession = (role: User['role'], session: StoredSession): void =>
  writeStorage(getSessionKey(role), session);
export const clearSession = (role: User['role']): void => removeStorage(getSessionKey(role));