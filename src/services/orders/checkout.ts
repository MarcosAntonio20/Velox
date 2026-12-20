/**
 * VELOX — Checkout: cálculo de frete e criação do pedido.
 *
 * O pedido é sempre recalculado a partir dos dados atuais de produtos, endereço
 * e cupom (preços, frete e desconto nunca vêm do cliente), como o back-end fará.
 */

import type { Order, OrderItem } from '../../types';
import { calculateOrderTotals } from '../../utils/pricing';
import { getAddressById } from '../authService';
import {
  adjustProductStock,
  decrementCouponUsage,
  getProductById,
  incrementCouponUsage,
  validateCoupon,
} from '../productService';
import { generateNextId } from '../storage';
import { loadOrders, saveOrders } from './repository';
import { formatOrderNumber, getShippingCostForState } from './rules';
import type { CreateOrderInput, CreateOrderItemInput } from './types';

interface OrderLine {
  productId: number;
  productName: string;
  quantity: number;
  unitPrice: number;
}

interface StockAdjustment {
  productId: number;
  quantity: number;
}

type OrderTotals = ReturnType<typeof calculateOrderTotals>;

/** Calcula o frete (antes de descontos) a partir da UF do endereço de entrega. */
export async function calculateShippingCost(state: string): Promise<number> {
  return getShippingCostForState(state);
}

/** Une linhas repetidas do mesmo produto e valida as quantidades. */
function mergeQuantities(items: CreateOrderItemInput[]): Map<number, number> {
  const quantities = new Map<number, number>();

  for (const item of items) {
    if (!Number.isInteger(item.quantity) || item.quantity < 1) {
      throw new Error('A quantidade de cada produto deve ser um número inteiro maior que zero.');
    }

    quantities.set(item.productId, (quantities.get(item.productId) ?? 0) + item.quantity);
  }

  return quantities;
}

/** Busca os produtos atuais e valida disponibilidade e estoque de cada linha. */
async function resolveOrderLines(quantities: Map<number, number>): Promise<OrderLine[]> {
  const lines: OrderLine[] = [];

  for (const [productId, quantity] of quantities) {
    const product = await getProductById(productId);

    if (!product) {
      throw new Error('Um dos produtos do carrinho não está mais disponível.');
    }

    if (product.stock < quantity) {
      throw new Error(
        product.stock === 0
          ? `"${product.name}" está sem estoque.`
          : `Estoque insuficiente para "${product.name}". Disponível: ${product.stock}.`,
      );
    }

    lines.push({
      productId: product.id,
      productName: product.name,
      quantity,
      unitPrice: product.price,
    });
  }

  return lines;
}

function buildOrder(
  orders: Order[],
  input: CreateOrderInput,
  addressId: number,
  couponId: number | null,
  lines: OrderLine[],
  totals: OrderTotals,
): Order {
  const orderId = generateNextId(orders);
  const firstItemId = generateNextId(orders.flatMap((order) => order.items));
  const now = new Date().toISOString();

  const items: OrderItem[] = lines.map((line, position) => ({
    id: firstItemId + position,
    orderId,
    productId: line.productId,
    productName: line.productName,
    quantity: line.quantity,
    unitPrice: line.unitPrice,
    subtotal: Math.round(line.unitPrice * line.quantity * 100) / 100,
  }));

  return {
    id: orderId,
    orderNumber: formatOrderNumber(orderId),
    userId: input.userId,
    addressId,
    couponId,
    status: 'Em processamento',
    paymentMethod: input.paymentMethod,
    subtotal: totals.subtotal,
    shippingCost: totals.shippingCost,
    discountAmount: totals.discountAmount,
    total: totals.total,
    trackingCode: null,
    items,
    createdAt: now,
    updatedAt: now,
  };
}

/**
 * Desfaz a baixa de estoque e o uso do cupom de um checkout que falhou.
 * Cada compensação é tentada de forma independente e este helper nunca lança:
 * assim, uma falha ao desfazer não mascara o erro original do `createOrder`.
 */
async function rollbackCheckout(
  appliedAdjustments: readonly StockAdjustment[],
  registeredCouponId: number | null,
): Promise<void> {
  for (const adjustment of appliedAdjustments) {
    try {
      await adjustProductStock(adjustment.productId, adjustment.quantity);
    } catch (rollbackError) {
      console.error(
        `[VELOX] Não foi possível devolver o estoque do produto ${adjustment.productId}.`,
        rollbackError,
      );
    }
  }

  if (registeredCouponId !== null) {
    try {
      await decrementCouponUsage(registeredCouponId);
    } catch (rollbackError) {
      console.error(
        `[VELOX] Não foi possível liberar o uso do cupom ${registeredCouponId}.`,
        rollbackError,
      );
    }
  }
}

/**
 * Cria um pedido a partir do carrinho: valida endereço, produtos, estoque e
 * cupom, calcula os totais, baixa o estoque e registra o uso do cupom.
 */
export async function createOrder(input: CreateOrderInput): Promise<Order> {
  if (input.items.length === 0) {
    throw new Error('O carrinho está vazio.');
  }

  const address = await getAddressById(input.addressId);

  if (!address || address.userId !== input.userId) {
    throw new Error('Selecione um endereço de entrega válido.');
  }

  const quantities = mergeQuantities(input.items);
  const lines = await resolveOrderLines(quantities);

  const rawSubtotal = lines.reduce((total, line) => total + line.unitPrice * line.quantity, 0);
  const shippingCost = await calculateShippingCost(address.state);
  const coupon = input.couponCode
    ? await validateCoupon(input.couponCode, { subtotal: rawSubtotal, userId: input.userId })
    : null;
  const totals = calculateOrderTotals(rawSubtotal, shippingCost, coupon);

  const appliedAdjustments: StockAdjustment[] = [];
  let registeredCouponId: number | null = null;

  try {
    for (const line of lines) {
      await adjustProductStock(line.productId, -line.quantity);
      appliedAdjustments.push({ productId: line.productId, quantity: line.quantity });
    }

    if (coupon) {
      await incrementCouponUsage(coupon.id);
      registeredCouponId = coupon.id;
    }

    const orders = loadOrders();
    const order = buildOrder(
      orders,
      input,
      address.id,
      coupon ? coupon.id : null,
      lines,
      totals,
    );

    saveOrders([...orders, order]);
    return order;
  } catch (error) {
    // Desfaz estoque e cupom caso algo falhe no meio do processo.
    await rollbackCheckout(appliedAdjustments, registeredCouponId);
    throw error;
  }
}