/**
 * VELOX — Sessão, login e cadastro.
 *
 * As sessões de cliente e administrador são separadas (ver `repository.ts`).
 */

import type { User } from '../../types';
import { generateNextId } from '../storage';
import {
  clearSession,
  loadCredentials,
  loadSession,
  loadUsers,
  saveCredentials,
  saveSession,
  saveUsers,
} from './repository';
import { hashPassword } from './passwordHash';
import type { AuthSession, RegisterInput, StoredSession } from './types';
import {
  assertNotBlank,
  assertValidEmail,
  assertValidPassword,
  formatCpf,
  isValidCpf,
  normalizeBirthDate,
  normalizeEmail,
} from './validation';

function createSession(user: User): AuthSession {
  const token = `velox-mock-token-${user.id}-${Date.now().toString(36)}`;
  const session: StoredSession = {
    userId: user.id,
    token,
    createdAt: new Date().toISOString(),
  };

  saveSession(user.role, session);
  return { user, token };
}

async function authenticate(
  email: string,
  password: string,
  role: User['role'],
): Promise<AuthSession> {
  const normalizedEmail = normalizeEmail(email);

  if (!normalizedEmail || !password) {
    throw new Error('Informe e-mail e senha.');
  }

  const user = loadUsers().find(
    (item) => normalizeEmail(item.email) === normalizedEmail && item.role === role,
  );
  const credential = user
    ? loadCredentials().find((item) => item.userId === user.id)
    : undefined;

  if (!user || !credential || credential.passwordHash !== hashPassword(password)) {
    throw new Error('E-mail ou senha inválidos.');
  }

  if (!user.isActive) {
    throw new Error('Esta conta está bloqueada. Entre em contato com o suporte VELOX.');
  }

  return createSession(user);
}

/** Restaura o usuário da sessão salva do papel informado (ou null se não houver / conta bloqueada). */
async function restoreSession(role: User['role']): Promise<User | null> {
  const session = loadSession(role);

  if (!session) {
    return null;
  }

  const user = loadUsers().find((item) => item.id === session.userId);

  // Sessão inválida: usuário removido, bloqueado ou com papel diferente do esperado
  // (inclui sessões antigas de admin que ficaram salvas na chave de cliente).
  if (!user || !user.isActive || user.role !== role) {
    clearSession(role);
    return null;
  }

  return user;
}

/** Login de cliente. */
export async function loginCustomer(email: string, password: string): Promise<AuthSession> {
  return authenticate(email, password, 'customer');
}

/** Login do administrador (ex.: admin@velox.com.br). */
export async function loginAdmin(email: string, password: string): Promise<AuthSession> {
  return authenticate(email, password, 'admin');
}

/** Cadastra um novo cliente e já abre a sessão. */
export async function registerCustomer(input: RegisterInput): Promise<AuthSession> {
  const users = loadUsers();
  const name = input.name.trim();
  const email = normalizeEmail(input.email);
  const phone = input.phone.trim();

  assertNotBlank(name, 'Informe o seu nome.');
  assertValidEmail(email);

  if (!isValidCpf(input.cpf)) {
    throw new Error('Informe um CPF válido.');
  }

  assertNotBlank(phone, 'Informe o seu telefone.');
  assertValidPassword(input.password);

  const birthDate = normalizeBirthDate(input.birthDate);
  const cpf = formatCpf(input.cpf);

  if (users.some((user) => normalizeEmail(user.email) === email)) {
    throw new Error('Já existe uma conta com este e-mail.');
  }

  if (users.some((user) => user.cpf === cpf)) {
    throw new Error('Já existe uma conta com este CPF.');
  }

  const user: User = {
    id: generateNextId(users),
    name,
    email,
    cpf,
    phone,
    birthDate,
    role: 'customer',
    isActive: true,
    createdAt: new Date().toISOString(),
  };

  saveUsers([...users, user]);
  saveCredentials([
    ...loadCredentials(),
    { userId: user.id, passwordHash: hashPassword(input.password) },
  ]);

  return createSession(user);
}

/** Encerra a sessão do papel informado (padrão: cliente). A sessão do outro papel não é afetada. */
export async function logout(role: User['role'] = 'customer'): Promise<void> {
  clearSession(role);
}

/** Cliente logado na loja (ou null). Nunca devolve um administrador. */
export async function getCurrentUser(): Promise<User | null> {
  return restoreSession('customer');
}

/** Administrador logado no painel (ou null). */
export async function getCurrentAdmin(): Promise<User | null> {
  return restoreSession('admin');
}