/**
 * VELOX — Atualização de status do pedido (admin) e cancelamento pelo cliente.
 */

import type { Order, OrderStatus } from '../../types';
import { adjustProductStock, decrementCouponUsage } from '../productService';
import { loadOrders, saveOrders } from './repository';
import {
  CUSTOMER_CANCELABLE_STATUSES,
  ORDER_STATUS_TRANSITIONS,
  generateTrackingCode,
} from './rules';
import type { UpdateOrderStatusOptions } from './types';

/** Código informado (se houver) ou o atual; ao enviar/entregar sem código, gera o rastreio. */
function resolveTrackingCode(
  current: Order,
  status: OrderStatus,
  requestedCode?: string | null,
): string | null {
  let trackingCode = current.trackingCode;

  if (requestedCode && requestedCode.trim()) {
    trackingCode = requestedCode.trim();
  }

  if ((status === 'Enviado' || status === 'Entregue') && !trackingCode) {
    trackingCode = generateTrackingCode(current.id);
  }

  return trackingCode;
}

/** Devolve ao estoque os itens do pedido cancelado e libera o uso do cupom. */
async function releaseOrderResources(order: Order): Promise<void> {
  for (const item of order.items) {
    try {
      await adjustProductStock(item.productId, item.quantity);
    } catch {
      // Produto removido do catálogo: não há estoque a restaurar.
    }
  }

  if (order.couponId !== null) {
    try {
      await decrementCouponUsage(order.couponId);
    } catch {
      // Cupom removido: não há uso a liberar.
    }
  }
}

/** Aplica a mudança de status, restaurando estoque e cupom quando o pedido é cancelado. */
async function applyStatusChange(
  orderId: number,
  status: OrderStatus,
  requestedTrackingCode?: string | null,
): Promise<Order> {
  const current = loadOrders().find((order) => order.id === orderId);

  if (!current) {
    throw new Error('Pedido não encontrado.');
  }

  if (current.status === status) {
    return current;
  }

  if (!ORDER_STATUS_TRANSITIONS[current.status].includes(status)) {
    throw new Error(`Não é possível alterar o pedido de "${current.status}" para "${status}".`);
  }

  const trackingCode = resolveTrackingCode(current, status, requestedTrackingCode);

  if (status === 'Cancelado') {
    await releaseOrderResources(current);
  }

  const updated: Order = {
    ...current,
    status,
    trackingCode,
    updatedAt: new Date().toISOString(),
  };

  // Relê a lista antes de gravar: o estoque/cupom acima são operações assíncronas.
  saveOrders(loadOrders().map((order) => (order.id === orderId ? updated : order)));

  return updated;
}

/** Atualiza o status do pedido (admin). Ao enviar/entregar sem código, gera o rastreio. */
export async function updateOrderStatus(
  orderId: number,
  status: OrderStatus,
  options: UpdateOrderStatusOptions = {},
): Promise<Order> {
  return applyStatusChange(orderId, status, options.trackingCode);
}

/** Cancelamento pelo cliente: permitido apenas antes de o pedido entrar em preparação. */
export async function cancelOrder(orderId: number, userId: number): Promise<Order> {
  const order = loadOrders().find((item) => item.id === orderId);

  if (!order || order.userId !== userId) {
    throw new Error('Pedido não encontrado.');
  }

  if (!CUSTOMER_CANCELABLE_STATUSES.includes(order.status)) {
    throw new Error(
      'Este pedido não pode mais ser cancelado. Entre em contato com o suporte VELOX.',
    );
  }

  return applyStatusChange(orderId, 'Cancelado');
}