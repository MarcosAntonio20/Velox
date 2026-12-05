/**
 * VELOX — Tipos públicos do serviço de catálogo (entrada / consulta).
 */

import type {
  Banner,
  BannerPosition,
  Category,
  Coupon,
  Product,
  ProductSpecs,
  Review,
} from '../../types';

export type ProductSpecsInput = Omit<ProductSpecs, 'id' | 'productId'>;

export type ProductInput = Omit<
  Product,
  'id' | 'slug' | 'rating' | 'reviewCount' | 'createdAt' | 'specs'
> & {
  slug?: string;
  specs: ProductSpecsInput;
};

export type ProductUpdateInput = Partial<Omit<ProductInput, 'specs'>> & {
  specs?: Partial<ProductSpecsInput>;
};

export type ProductSortOption =
  | 'featured'
  | 'newest'
  | 'priceAsc'
  | 'priceDesc'
  | 'rating'
  | 'name';

export interface ProductQuery {
  categoryId?: number;
  search?: string;
  featuredOnly?: boolean;
  includeInactive?: boolean;
  sortBy?: ProductSortOption;
}

export type CategoryInput = Omit<Category, 'id' | 'slug'> & { slug?: string };

export type BannerInput = Omit<Banner, 'id'>;

export interface BannerQuery {
  position?: BannerPosition;
  includeInactive?: boolean;
}

export type CouponInput = Omit<Coupon, 'id' | 'usedCount' | 'createdAt'>;

export interface CouponValidationContext {
  subtotal: number;
  userId?: number | null;
}

export type ReviewInput = Pick<Review, 'productId' | 'userId' | 'rating' | 'title' | 'comment'>;

export type ReviewUpdateInput = Partial<Pick<Review, 'rating' | 'title' | 'comment'>>;