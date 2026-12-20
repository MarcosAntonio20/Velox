/**
 * VELOX — Consultas de pedidos (usuário e admin).
 */

import type { Order } from '../../types';
import { normalizeText } from '../../utils/helpers';
import { loadOrders } from './repository';
import type { OrderQuery } from './types';

/** Texto de busca padronizado: sem acentos/caixa, sem nenhum "#" e sem espaços nas pontas. */
const normalizeSearchTerm = (value: string): string =>
  normalizeText(value).replace(/#/g, '').trim();

/** Limite de data em milissegundos, ou null quando ausente ou inválido (o filtro é ignorado). */
function parseDateBoundary(value?: string): number | null {
  if (!value) {
    return null;
  }

  const time = new Date(value).getTime();
  return Number.isNaN(time) ? null : time;
}

/** Cópia ordenada do mais recente para o mais antigo (não altera a lista recebida). */
function sortByNewest(orders: readonly Order[]): Order[] {
  return [...orders].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime() || b.id - a.id,
  );
}

/** Pedidos de um usuário, do mais recente para o mais antigo. */
export async function getOrdersByUser(userId: number): Promise<Order[]> {
  return sortByNewest(loadOrders().filter((order) => order.userId === userId));
}

/** Todos os pedidos (admin), com filtros opcionais. */
export async function getAllOrders(query: OrderQuery = {}): Promise<Order[]> {
  const { status, userId, search } = query;
  const searchTerm = search ? normalizeSearchTerm(search) : '';
  const fromTime = parseDateBoundary(query.dateFrom);
  const toTime = parseDateBoundary(query.dateTo);

  return sortByNewest(
    loadOrders().filter((order) => {
      if (status && order.status !== status) {
        return false;
      }

      if (userId !== undefined && order.userId !== userId) {
        return false;
      }

      const createdTime = new Date(order.createdAt).getTime();

      if (fromTime !== null && createdTime < fromTime) {
        return false;
      }

      if (toTime !== null && createdTime > toTime) {
        return false;
      }

      if (searchTerm) {
        const haystack = normalizeSearchTerm(`${order.orderNumber} ${order.trackingCode ?? ''}`);
        return haystack.includes(searchTerm);
      }

      return true;
    }),
  );
}

/** Busca um pedido. Se `userId` for informado, o pedido precisa pertencer a ele. */
export async function getOrderById(orderId: number, userId?: number): Promise<Order | null> {
  const order = loadOrders().find((item) => item.id === orderId);

  if (!order || (userId !== undefined && order.userId !== userId)) {
    return null;
  }

  return order;
}