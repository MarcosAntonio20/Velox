/**
 * VELOX — Acesso ao storage de pedidos (seed automático a partir do mockData).
 */

import { orders as seedOrders } from '../../data/mockData';
import type { Order } from '../../types';
import { STORAGE_KEYS, readStorage, writeStorage } from '../storage';

export const loadOrders = (): Order[] =>
  readStorage<Order[]>(STORAGE_KEYS.orders, () => seedOrders);
export const saveOrders = (value: Order[]): void => writeStorage(STORAGE_KEYS.orders, value);