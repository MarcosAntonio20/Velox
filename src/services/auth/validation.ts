/**
 * VELOX — Validações, normalizações e formatações de dados de conta
 * (e-mail, CPF, CEP, data de nascimento, senha e endereço).
 */

import type { AddressInput } from './types';

const MIN_PASSWORD_LENGTH = 6;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Lança erro quando o texto está vazio ou só tem espaços (não altera o valor). */
export function assertNotBlank(value: string, message: string): void {
  if (!value.trim()) {
    throw new Error(message);
  }
}

export const normalizeEmail = (email: string): string => email.trim().toLowerCase();

export function isValidCpf(cpf: string): boolean {
  const digits = cpf.replace(/\D/g, '');

  if (digits.length !== 11 || /^(\d)\1{10}$/.test(digits)) {
    return false;
  }

  for (let length = 9; length < 11; length += 1) {
    let sum = 0;

    for (let index = 0; index < length; index += 1) {
      sum += Number(digits[index]) * (length + 1 - index);
    }

    const checkDigit = ((sum * 10) % 11) % 10;

    if (checkDigit !== Number(digits[length])) {
      return false;
    }
  }

  return true;
}

export function formatCpf(cpf: string): string {
  const digits = cpf.replace(/\D/g, '');
  return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9)}`;
}

export function formatZipCode(zipCode: string): string {
  const digits = zipCode.replace(/\D/g, '');

  if (digits.length !== 8) {
    throw new Error('Informe um CEP válido com 8 dígitos.');
  }

  return `${digits.slice(0, 5)}-${digits.slice(5)}`;
}

export function normalizeBirthDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    throw new Error('Informe uma data de nascimento válida.');
  }

  if (date.getTime() > Date.now()) {
    throw new Error('A data de nascimento não pode estar no futuro.');
  }

  return date.toISOString();
}

export function assertValidPassword(password: string): void {
  if (password.length < MIN_PASSWORD_LENGTH) {
    throw new Error(`A senha deve ter pelo menos ${MIN_PASSWORD_LENGTH} caracteres.`);
  }
}

export function assertValidEmail(email: string): void {
  if (!EMAIL_PATTERN.test(email)) {
    throw new Error('Informe um e-mail válido.');
  }
}

export function normalizeAddress(input: AddressInput): AddressInput {
  const recipientName = input.recipientName.trim();
  const street = input.street.trim();
  const number = input.number.trim();
  const neighborhood = input.neighborhood.trim();
  const city = input.city.trim();
  const state = input.state.trim().toUpperCase();
  const complement = input.complement && input.complement.trim() ? input.complement.trim() : null;

  if (!recipientName || !street || !number || !neighborhood || !city) {
    throw new Error('Preencha todos os campos obrigatórios do endereço.');
  }

  if (!/^[A-Z]{2}$/.test(state)) {
    throw new Error('Informe a sigla do estado com 2 letras (ex.: SP).');
  }

  return {
    label: input.label.trim() || 'Endereço',
    recipientName,
    zipCode: formatZipCode(input.zipCode),
    street,
    number,
    complement,
    neighborhood,
    city,
    state,
    isDefault: input.isDefault,
  };
}