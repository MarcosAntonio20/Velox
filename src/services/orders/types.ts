/**
 * VELOX — Tipos públicos do serviço de pedidos (entrada / consulta).
 */

import type { OrderStatus, PaymentMethod } from '../../types';

export interface CreateOrderItemInput {
  productId: number;
  quantity: number;
}

export interface CreateOrderInput {
  userId: number;
  addressId: number;
  paymentMethod: PaymentMethod;
  items: CreateOrderItemInput[];
  couponCode?: string | null;
}

export interface OrderQuery {
  status?: OrderStatus;
  userId?: number;
  /** Busca por número do pedido (com ou sem "#") ou código de rastreio. */
  search?: string;
  /** Data inicial (ISO 8601), inclusiva. Valor inválido é ignorado. */
  dateFrom?: string;
  /** Data final (ISO 8601), inclusiva. Valor inválido é ignorado. */
  dateTo?: string;
}

export interface UpdateOrderStatusOptions {
  trackingCode?: string | null;
}