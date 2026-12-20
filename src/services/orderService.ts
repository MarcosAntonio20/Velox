/**
 * VELOX — Serviço de pedidos.
 *
 * Criação do pedido no checkout, listagem do usuário, listagem geral (admin) e
 * atualização de status.
 *
 * Este arquivo é o ponto de entrada público: a implementação vive em
 * `./orders/*` (um arquivo por responsabilidade) e tudo o que já era exportado
 * daqui continua sendo exportado com o mesmo nome e a mesma assinatura.
 *
 * Todos os métodos retornam Promise<T> e persistem no localStorage. Ao integrar
 * o back-end Node.js + MySQL, troque o corpo das funções por `fetch()`.
 *
 * O pedido é sempre recalculado a partir dos dados atuais de produtos, endereço
 * e cupom (preços, frete e desconto nunca vêm do cliente), como o back-end fará.
 */

export type {
  CreateOrderInput,
  CreateOrderItemInput,
  OrderQuery,
  UpdateOrderStatusOptions,
} from './orders/types';

export { ORDER_STATUS_TRANSITIONS } from './orders/rules';

export { calculateShippingCost, createOrder } from './orders/checkout';

export { getAllOrders, getOrderById, getOrdersByUser } from './orders/queries';

export { cancelOrder, updateOrderStatus } from './orders/statusTransitions';