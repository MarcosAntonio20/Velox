/**
 * VELOX — Regras do catálogo que dependem de pedidos.
 *
 * Único arquivo do catálogo que lê `orders`. Cupons e avaliações consultam
 * os pedidos apenas por estas funções.
 */

import { orders as seedOrders } from '../../data/mockData';
import type { Order } from '../../types';
import { STORAGE_KEYS, readStorage } from '../storage';

const loadOrders = (): Order[] => readStorage<Order[]>(STORAGE_KEYS.orders, () => seedOrders);

/** Cupom já usado em algum pedido (bloqueia a exclusão do cupom). */
export function isCouponUsedInOrders(couponId: number): boolean {
  return loadOrders().some((order) => order.couponId === couponId);
}

/** O usuário já tem algum pedido não cancelado (invalida cupom de primeira compra). */
export function hasPreviousOrders(userId: number): boolean {
  return loadOrders().some((order) => order.userId === userId && order.status !== 'Cancelado');
}

/** O usuário tem um pedido entregue com o produto (compra verificada na avaliação). */
export function hasDeliveredPurchase(userId: number, productId: number): boolean {
  return loadOrders().some(
    (order) =>
      order.userId === userId &&
      order.status === 'Entregue' &&
      order.items.some((item) => item.productId === productId),
  );
}