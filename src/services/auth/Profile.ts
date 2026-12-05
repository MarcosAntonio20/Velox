/**
 * VELOX — Consulta de usuários, dados cadastrais e senha.
 */

import type { User } from '../../types';
import { removeUndefined } from '../../utils/helpers';
import { replaceAt } from './collections';
import { hashPassword } from './passwordHash';
import { loadCredentials, loadUsers, saveCredentials, saveUsers } from './repository';
import type { UpdateProfileInput } from './types';
import {
  assertNotBlank,
  assertValidEmail,
  assertValidPassword,
  normalizeBirthDate,
  normalizeEmail,
} from './validation';

export async function getUserById(userId: number): Promise<User | null> {
  return loadUsers().find((user) => user.id === userId) ?? null;
}

/** Busca vários usuários de uma vez (uso no admin, ex.: nome do cliente em cada pedido). */
export async function getUsersByIds(userIds: number[]): Promise<User[]> {
  const ids = new Set(userIds);
  return loadUsers().filter((user) => ids.has(user.id));
}

/** Nomes públicos (ex.: "Rafael A.") para exibir autores de avaliações sem expor dados pessoais. */
export async function getUserDisplayNames(userIds: number[]): Promise<Record<number, string>> {
  const ids = new Set(userIds);
  const names: Record<number, string> = {};

  loadUsers()
    .filter((user) => ids.has(user.id))
    .forEach((user) => {
      const parts = user.name.trim().split(/\s+/);
      const lastInitial = parts.length > 1 ? ` ${parts[parts.length - 1].charAt(0).toUpperCase()}.` : '';
      names[user.id] = `${parts[0]}${lastInitial}`;
    });

  return names;
}

/**
 * Atualização parcial: só os campos informados (name, email, phone, birthDate) são
 * alterados e normalizados; os ausentes mantêm o valor atual e nenhum outro campo
 * do usuário (role, cpf, isActive...) pode ser sobrescrito por esta função.
 */
export async function updateProfile(userId: number, input: UpdateProfileInput): Promise<User> {
  const users = loadUsers();
  const index = users.findIndex((user) => user.id === userId);

  if (index === -1) {
    throw new Error('Usuário não encontrado.');
  }

  const current = users[index];
  const changes = removeUndefined(input);

  const name = changes.name !== undefined ? changes.name.trim() : current.name;
  const phone = changes.phone !== undefined ? changes.phone.trim() : current.phone;
  const normalizedEmail = normalizeEmail(changes.email ?? current.email);

  assertNotBlank(name, 'Informe o seu nome.');
  assertNotBlank(phone, 'Informe o seu telefone.');
  assertValidEmail(normalizedEmail);

  const birthDate =
    changes.birthDate !== undefined ? normalizeBirthDate(changes.birthDate) : current.birthDate;

  if (users.some((user) => user.id !== userId && normalizeEmail(user.email) === normalizedEmail)) {
    throw new Error('Já existe uma conta com este e-mail.');
  }

  const updated: User = {
    ...current,
    id: userId,
    name,
    phone,
    email: changes.email !== undefined ? normalizedEmail : current.email,
    birthDate,
  };

  saveUsers(replaceAt(users, index, updated));
  return updated;
}

export async function changePassword(
  userId: number,
  currentPassword: string,
  newPassword: string,
): Promise<void> {
  const credentials = loadCredentials();
  const index = credentials.findIndex((credential) => credential.userId === userId);

  if (index === -1) {
    throw new Error('Usuário não encontrado.');
  }

  if (credentials[index].passwordHash !== hashPassword(currentPassword)) {
    throw new Error('A senha atual está incorreta.');
  }

  assertValidPassword(newPassword);

  if (currentPassword === newPassword) {
    throw new Error('A nova senha deve ser diferente da senha atual.');
  }

  saveCredentials(
    replaceAt(credentials, index, { ...credentials[index], passwordHash: hashPassword(newPassword) }),
  );
}