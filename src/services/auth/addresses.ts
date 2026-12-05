/**
 * VELOX — Endereços do usuário.
 */

import type { UserAddress } from '../../types';
import { removeUndefined } from '../../utils/helpers';
import { generateNextId } from '../storage';
import { isAddressUsedInOrders } from './orderRules';
import { loadAddresses, saveAddresses } from './repository';
import type { AddressInput } from './types';
import { normalizeAddress } from './validation';

function toAddressInput(address: UserAddress): AddressInput {
  return {
    label: address.label,
    recipientName: address.recipientName,
    zipCode: address.zipCode,
    street: address.street,
    number: address.number,
    complement: address.complement,
    neighborhood: address.neighborhood,
    city: address.city,
    state: address.state,
    isDefault: address.isDefault,
  };
}

/** Endereços do usuário, com o padrão primeiro. */
export async function getAddressesByUser(userId: number): Promise<UserAddress[]> {
  return loadAddresses()
    .filter((address) => address.userId === userId)
    .sort((a, b) => Number(b.isDefault) - Number(a.isDefault) || a.id - b.id);
}

export async function getAddressById(addressId: number): Promise<UserAddress | null> {
  return loadAddresses().find((address) => address.id === addressId) ?? null;
}

export async function addAddress(userId: number, input: AddressInput): Promise<UserAddress> {
  const addresses = loadAddresses();
  const normalized = normalizeAddress(input);
  const isFirstAddress = !addresses.some((address) => address.userId === userId);
  const isDefault = isFirstAddress || normalized.isDefault;

  const address: UserAddress = {
    ...normalized,
    id: generateNextId(addresses),
    userId,
    isDefault,
  };

  const next = isDefault
    ? addresses.map((item) => (item.userId === userId ? { ...item, isDefault: false } : item))
    : addresses;

  saveAddresses([...next, address]);
  return address;
}

export async function updateAddress(
  userId: number,
  addressId: number,
  input: Partial<AddressInput>,
): Promise<UserAddress> {
  const addresses = loadAddresses();
  const index = addresses.findIndex(
    (address) => address.id === addressId && address.userId === userId,
  );

  if (index === -1) {
    throw new Error('Endereço não encontrado.');
  }

  const current = addresses[index];
  const normalized = normalizeAddress({ ...toAddressInput(current), ...removeUndefined(input) });

  // O endereço padrão só deixa de ser padrão quando outro endereço é definido como padrão.
  const isDefault = normalized.isDefault || current.isDefault;
  const updated: UserAddress = { ...normalized, id: addressId, userId, isDefault };

  const next = addresses.map((item) => {
    if (item.id === addressId) {
      return updated;
    }

    return isDefault && item.userId === userId ? { ...item, isDefault: false } : item;
  });

  saveAddresses(next);
  return updated;
}

/** Bloqueia a exclusão de endereços vinculados a pedidos (como um ON DELETE RESTRICT). */
export async function deleteAddress(userId: number, addressId: number): Promise<void> {
  const addresses = loadAddresses();
  const address = addresses.find((item) => item.id === addressId && item.userId === userId);

  if (!address) {
    throw new Error('Endereço não encontrado.');
  }

  if (isAddressUsedInOrders(addressId)) {
    throw new Error('Este endereço está vinculado a pedidos e não pode ser excluído.');
  }

  const remaining = addresses.filter((item) => item.id !== addressId);

  if (address.isDefault) {
    const nextDefault = remaining.find((item) => item.userId === userId);

    if (nextDefault) {
      saveAddresses(
        remaining.map((item) => (item.id === nextDefault.id ? { ...item, isDefault: true } : item)),
      );
      return;
    }
  }

  saveAddresses(remaining);
}

export async function setDefaultAddress(userId: number, addressId: number): Promise<UserAddress> {
  const addresses = loadAddresses();

  if (!addresses.some((address) => address.id === addressId && address.userId === userId)) {
    throw new Error('Endereço não encontrado.');
  }

  const next = addresses.map((address) =>
    address.userId === userId ? { ...address, isDefault: address.id === addressId } : address,
  );

  saveAddresses(next);
  return next.find((address) => address.id === addressId) as UserAddress;
}