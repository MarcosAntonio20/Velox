/**
 * VELOX — Catálogo: cupons.
 *
 * As regras que dependem de pedidos (primeira compra, cupom já usado) ficam em
 * `orderRules.ts`.
 */

import type { Coupon } from '../../types';
import { removeUndefined } from '../../utils/helpers';
import { formatCurrency } from '../../utils/pricing';
import { generateNextId } from '../storage';
import { hasPreviousOrders, isCouponUsedInOrders } from './orderRules';
import { loadCoupons, saveCoupons } from './repository';
import type { CouponInput, CouponValidationContext } from './types';
import {
  assertExists,
  assertNoDuplicate,
  assertPresent,
  findIndexOrThrow,
  normalizeCode,
  removeById,
  replaceAt,
} from './validation';

function assertValidCouponValues(
  coupon: Pick<Coupon, 'discountType' | 'discountValue' | 'minOrderValue' | 'maxUses'>,
): void {
  if (!Number.isFinite(coupon.discountValue) || coupon.discountValue <= 0) {
    throw new Error('O valor do desconto deve ser maior que zero.');
  }

  if (coupon.discountType !== 'fixed' && coupon.discountValue > 100) {
    throw new Error('O desconto percentual não pode ser maior que 100%.');
  }

  if (!Number.isFinite(coupon.minOrderValue) || coupon.minOrderValue < 0) {
    throw new Error('O pedido mínimo não pode ser negativo.');
  }

  if (!Number.isInteger(coupon.maxUses) || coupon.maxUses < 1) {
    throw new Error('O limite de usos deve ser um número inteiro maior que zero.');
  }
}

/** Atualiza `usedCount` do cupom com o valor calculado por `getNextCount`. */
function changeCouponUsage(couponId: number, getNextCount: (coupon: Coupon) => number): Coupon {
  const coupons = loadCoupons();
  const index = findIndexOrThrow(coupons, couponId, 'Cupom não encontrado.');

  const updated: Coupon = { ...coupons[index], usedCount: getNextCount(coupons[index]) };

  saveCoupons(replaceAt(coupons, index, updated));
  return updated;
}

export async function getCoupons(): Promise<Coupon[]> {
  return [...loadCoupons()].sort((a, b) => a.id - b.id);
}

export async function getCouponById(id: number): Promise<Coupon | null> {
  return loadCoupons().find((coupon) => coupon.id === id) ?? null;
}

export async function getCouponByCode(code: string): Promise<Coupon | null> {
  const normalizedCode = normalizeCode(code);
  return loadCoupons().find((coupon) => coupon.code === normalizedCode) ?? null;
}

export async function createCoupon(input: CouponInput): Promise<Coupon> {
  const coupons = loadCoupons();
  const code = normalizeCode(input.code);

  assertPresent(code, 'Informe o código do cupom.');
  assertNoDuplicate(coupons, (coupon) => coupon.code === code, 'Já existe um cupom com este código.');
  assertValidCouponValues(input);

  const coupon: Coupon = {
    ...input,
    id: generateNextId(coupons),
    code,
    usedCount: 0,
    createdAt: new Date().toISOString(),
  };

  saveCoupons([...coupons, coupon]);
  return coupon;
}

export async function updateCoupon(id: number, input: Partial<CouponInput>): Promise<Coupon> {
  const coupons = loadCoupons();
  const index = findIndexOrThrow(coupons, id, 'Cupom não encontrado.');

  const fields = removeUndefined(input);
  const merged: Coupon = { ...coupons[index], ...fields, id };
  const code = fields.code !== undefined ? normalizeCode(fields.code) : merged.code;

  assertPresent(code, 'Informe o código do cupom.');

  const updated: Coupon = { ...merged, code };

  assertNoDuplicate(
    coupons,
    (coupon) => coupon.id !== id && coupon.code === updated.code,
    'Já existe um cupom com este código.',
  );
  assertValidCouponValues(updated);

  saveCoupons(replaceAt(coupons, index, updated));
  return updated;
}

/** Cupons já usados em pedidos não podem ser excluídos; desative-os. */
export async function deleteCoupon(id: number): Promise<void> {
  const coupons = loadCoupons();

  assertExists(coupons, id, 'Cupom não encontrado.');

  if (isCouponUsedInOrders(id)) {
    throw new Error('Este cupom já foi usado em pedidos. Desative-o em vez de excluí-lo.');
  }

  saveCoupons(removeById(coupons, id));
}

/**
 * Valida um cupom para o contexto informado (subtotal dos produtos e usuário).
 * Retorna o cupom ou lança um Error com a mensagem de motivo da recusa.
 */
export async function validateCoupon(
  code: string,
  context: CouponValidationContext,
): Promise<Coupon> {
  const normalizedCode = normalizeCode(code);

  assertPresent(normalizedCode, 'Informe o código do cupom.');

  const coupon = loadCoupons().find((item) => item.code === normalizedCode);

  if (!coupon || !coupon.isActive) {
    throw new Error('Cupom inválido ou inativo.');
  }

  if (new Date(coupon.expiresAt).getTime() < Date.now()) {
    throw new Error('Este cupom está expirado.');
  }

  if (coupon.usedCount >= coupon.maxUses) {
    throw new Error('Este cupom atingiu o limite de usos.');
  }

  if (context.subtotal < coupon.minOrderValue) {
    throw new Error(
      `Este cupom exige um pedido mínimo de ${formatCurrency(coupon.minOrderValue)}.`,
    );
  }

  if (coupon.isFirstPurchaseOnly) {
    if (!context.userId) {
      throw new Error('Faça login para usar este cupom de primeira compra.');
    }

    if (hasPreviousOrders(context.userId)) {
      throw new Error('Este cupom é válido apenas na primeira compra.');
    }
  }

  return coupon;
}

/** Registra o uso de um cupom (chamado pelo orderService ao criar um pedido). */
export async function incrementCouponUsage(couponId: number): Promise<Coupon> {
  return changeCouponUsage(couponId, (coupon) => coupon.usedCount + 1);
}

/** Libera um uso do cupom (chamado pelo orderService ao cancelar um pedido). */
export async function decrementCouponUsage(couponId: number): Promise<Coupon> {
  return changeCouponUsage(couponId, (coupon) => Math.max(0, coupon.usedCount - 1));
}