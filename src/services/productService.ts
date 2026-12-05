/**
 * VELOX — Serviço de catálogo.
 *
 * CRUD de produtos, categorias, banners, cupons e avaliações (loja e admin).
 *
 * Este arquivo é o ponto de entrada público: a implementação vive em
 * `./catalog/*` (um arquivo por domínio).
 *
 * Todos os métodos retornam Promise<T> e persistem no localStorage. Quando o
 * back-end Node.js + MySQL existir, basta trocar o corpo de cada função por um
 * `fetch()` mantendo as mesmas assinaturas.
 */

export type {
  BannerInput,
  BannerQuery,
  CategoryInput,
  CouponInput,
  CouponValidationContext,
  ProductInput,
  ProductQuery,
  ProductSortOption,
  ProductSpecsInput,
  ProductUpdateInput,
  ReviewInput,
  ReviewUpdateInput,
} from './catalog/types';

export {
  adjustProductStock,
  createProduct,
  deleteProduct,
  getProductById,
  getProductBySlug,
  getProducts,
  getRelatedProducts,
  updateProduct,
} from './catalog/products';

export {
  createCategory,
  deleteCategory,
  getCategories,
  getCategoryById,
  getCategoryBySlug,
  updateCategory,
} from './catalog/categories';

export {
  createBanner,
  deleteBanner,
  getBannerById,
  getBanners,
  updateBanner,
} from './catalog/banners';

export {
  createCoupon,
  decrementCouponUsage,
  deleteCoupon,
  getCouponByCode,
  getCouponById,
  getCoupons,
  incrementCouponUsage,
  updateCoupon,
  validateCoupon,
} from './catalog/coupons';

export {
  createReview,
  deleteReview,
  getReviews,
  getReviewsByProduct,
  getReviewsByUser,
  updateReview,
} from './catalog/reviews';