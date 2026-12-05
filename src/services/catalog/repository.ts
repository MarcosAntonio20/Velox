/**
 * VELOX — Acesso ao storage do catálogo (seed automático a partir do mockData).
 *
 * Único lugar que conhece as chaves do localStorage de produtos, categorias,
 * banners, cupons e avaliações. Os pedidos ficam isolados em `orderRules.ts`.
 */

import {
  banners as seedBanners,
  categories as seedCategories,
  coupons as seedCoupons,
  products as seedProducts,
  reviews as seedReviews,
} from '../../data/mockData';
import type { Banner, Category, Coupon, Product, Review } from '../../types';
import { STORAGE_KEYS, readStorage, writeStorage } from '../storage';

export const loadProducts = (): Product[] =>
  readStorage<Product[]>(STORAGE_KEYS.products, () => seedProducts);
export const saveProducts = (value: Product[]): void => writeStorage(STORAGE_KEYS.products, value);

export const loadCategories = (): Category[] =>
  readStorage<Category[]>(STORAGE_KEYS.categories, () => seedCategories);
export const saveCategories = (value: Category[]): void =>
  writeStorage(STORAGE_KEYS.categories, value);

export const loadBanners = (): Banner[] =>
  readStorage<Banner[]>(STORAGE_KEYS.banners, () => seedBanners);
export const saveBanners = (value: Banner[]): void => writeStorage(STORAGE_KEYS.banners, value);

export const loadCoupons = (): Coupon[] =>
  readStorage<Coupon[]>(STORAGE_KEYS.coupons, () => seedCoupons);
export const saveCoupons = (value: Coupon[]): void => writeStorage(STORAGE_KEYS.coupons, value);

export const loadReviews = (): Review[] =>
  readStorage<Review[]>(STORAGE_KEYS.reviews, () => seedReviews);
export const saveReviews = (value: Review[]): void => writeStorage(STORAGE_KEYS.reviews, value);