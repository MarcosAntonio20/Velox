/**
 * VELOX — Regras de negócio de pedidos: transições de status, cancelamento
 * pelo cliente, tabela de frete e formatação de número/rastreio.
 */

import type { OrderStatus } from '../../types';

/** Próximos status permitidos a partir de cada status (estados finais não mudam). */
export const ORDER_STATUS_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  'Em processamento': ['Pagamento aprovado', 'Preparando', 'Enviado', 'Entregue', 'Cancelado'],
  'Pagamento aprovado': ['Preparando', 'Enviado', 'Entregue', 'Cancelado'],
  Preparando: ['Enviado', 'Entregue', 'Cancelado'],
  Enviado: ['Entregue'],
  Entregue: [],
  Cancelado: [],
};

/** Status em que o próprio cliente ainda pode cancelar o pedido. */
export const CUSTOMER_CANCELABLE_STATUSES: OrderStatus[] = ['Em processamento', 'Pagamento aprovado'];

/** Frete por UF (mock). Estados não listados usam o valor padrão. */
const SHIPPING_COST_BY_STATE: Record<string, number> = {
  SP: 19.9,
  RJ: 24.9,
  MG: 24.9,
  ES: 24.9,
  PR: 29.9,
  SC: 29.9,
  RS: 29.9,
  DF: 39.9,
  GO: 39.9,
  MT: 39.9,
  MS: 39.9,
};

const DEFAULT_SHIPPING_COST = 49.9;

/** Frete (antes de descontos) a partir da UF do endereço de entrega. */
export const getShippingCostForState = (state: string): number =>
  SHIPPING_COST_BY_STATE[state.trim().toUpperCase()] ?? DEFAULT_SHIPPING_COST;

export const formatOrderNumber = (id: number): string => `#${String(id).padStart(6, '0')}`;

export const generateTrackingCode = (orderId: number): string =>
  `VLX${String(orderId).padStart(8, '0')}BR`;