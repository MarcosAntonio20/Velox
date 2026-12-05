/**
 * VELOX — Administração de clientes (admin).
 */

import type { User } from '../../types';
import { normalizeText } from '../../utils/helpers';
import { replaceAt } from './collections';
import { hasOrdersFromUser } from './orderRules';
import {
  loadAddresses,
  loadCredentials,
  loadUsers,
  saveAddresses,
  saveCredentials,
  saveUsers,
} from './repository';
import type { CustomerQuery } from './types';

/** Lista clientes (admin), com busca por nome, e-mail, CPF ou telefone. */
export async function getCustomers(query: CustomerQuery = {}): Promise<User[]> {
  const normalizedSearch = query.search ? normalizeText(query.search) : '';

  return loadUsers()
    .filter((user) => {
      if (user.role !== 'customer') {
        return false;
      }

      if (query.isActive !== undefined && user.isActive !== query.isActive) {
        return false;
      }

      if (normalizedSearch) {
        const haystack = normalizeText(`${user.name} ${user.email} ${user.cpf} ${user.phone}`);
        return haystack.includes(normalizedSearch);
      }

      return true;
    })
    .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
}

async function setCustomerActiveStatus(userId: number, isActive: boolean): Promise<User> {
  const users = loadUsers();
  const index = users.findIndex((user) => user.id === userId);

  if (index === -1) {
    throw new Error('Cliente não encontrado.');
  }

  if (users[index].role !== 'customer') {
    throw new Error('Apenas contas de clientes podem ser bloqueadas ou desbloqueadas.');
  }

  const updated: User = { ...users[index], isActive };

  saveUsers(replaceAt(users, index, updated));
  return updated;
}

export async function blockCustomer(userId: number): Promise<User> {
  return setCustomerActiveStatus(userId, false);
}

export async function unblockCustomer(userId: number): Promise<User> {
  return setCustomerActiveStatus(userId, true);
}

/** Exclui um cliente (admin). Clientes com pedidos não podem ser excluídos: bloqueie-os. */
export async function deleteCustomer(userId: number): Promise<void> {
  const users = loadUsers();
  const user = users.find((item) => item.id === userId);

  if (!user) {
    throw new Error('Cliente não encontrado.');
  }

  if (user.role !== 'customer') {
    throw new Error('Apenas contas de clientes podem ser excluídas.');
  }

  if (hasOrdersFromUser(userId)) {
    throw new Error(
      'Este cliente possui pedidos e não pode ser excluído. Bloqueie a conta em vez de excluí-la.',
    );
  }

  saveUsers(users.filter((item) => item.id !== userId));
  saveCredentials(loadCredentials().filter((credential) => credential.userId !== userId));
  saveAddresses(loadAddresses().filter((address) => address.userId !== userId));
}