/**
 * VELOX — Regras de contas que dependem de pedidos.
 *
 * Único arquivo de `auth` que lê `orders`. Endereços e clientes consultam
 * os pedidos apenas por estas funções.
 */

import { orders as seedOrders } from '../../data/mockData';
import type { Order } from '../../types';
import { STORAGE_KEYS, readStorage } from '../storage';

const loadOrders = (): Order[] => readStorage<Order[]>(STORAGE_KEYS.orders, () => seedOrders);

/** Endereço vinculado a algum pedido (bloqueia a exclusão do endereço). */
export function isAddressUsedInOrders(addressId: number): boolean {
  return loadOrders().some((order) => order.addressId === addressId);
}

/** Cliente com algum pedido (bloqueia a exclusão do cliente; bloqueie-o em vez disso). */
export function hasOrdersFromUser(userId: number): boolean {
  return loadOrders().some((order) => order.userId === userId);
}