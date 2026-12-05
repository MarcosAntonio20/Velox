/**
 * VELOX — Tipos do serviço de autenticação e contas.
 */

import type { User, UserAddress } from '../../types';

/** Tabela: user_credentials (1:1 com users). Nunca exposta à interface. */
export interface UserCredential {
  userId: number;
  passwordHash: string;
}

export interface AuthSession {
  user: User;
  token: string;
}

/** Sessão como é gravada no localStorage (uso interno; não faz parte da API pública). */
export interface StoredSession {
  userId: number;
  token: string;
  createdAt: string;
}

export interface RegisterInput {
  name: string;
  email: string;
  cpf: string;
  phone: string;
  birthDate: string;
  password: string;
}

export type UpdateProfileInput = Partial<Pick<User, 'name' | 'email' | 'phone' | 'birthDate'>>;

export type AddressInput = Omit<UserAddress, 'id' | 'userId'>;

export interface CustomerQuery {
  search?: string;
  isActive?: boolean;
}