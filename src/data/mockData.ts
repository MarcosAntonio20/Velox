/**
 * VELOX — Dados iniciais (mock).
 *
 * Arquivo central mantido para retrocompatibilidade: reexporta tudo o que o
 * antigo mockData.ts exportava. Os dados agora vivem em `./mock/*`.
 *
 * Os dados seguem as interfaces de `src/types/index.ts` e já respeitam as
 * relações entre entidades (chaves estrangeiras), de forma que a troca por
 * chamadas ao back-end Node.js + MySQL não exija mudanças nos componentes.
 */

export { categories } from './mock/categories';
export { reviews } from './mock/reviews';
export { products } from './mock/products';
export { users } from './mock/users';
export { userAddresses } from './mock/userAddresses';
export { coupons } from './mock/coupons';
export { orders } from './mock/orders';
export { banners } from './mock/banners';