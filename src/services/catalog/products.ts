/**
 * VELOX — Catálogo: produtos.
 */

import type { Product } from '../../types';
import { normalizeText, removeUndefined, slugify } from '../../utils/helpers';
import { generateNextId } from '../storage';
import { loadCategories, loadProducts, saveProducts } from './repository';
import { removeReviewsByProduct } from './reviews';
import type { ProductInput, ProductQuery, ProductSortOption, ProductUpdateInput } from './types';
import {
  assertExists,
  assertNoDuplicate,
  assertNotBlank,
  assertPresent,
  findIndexOrThrow,
  removeById,
  replaceAt,
  resolveSlug,
} from './validation';

function assertValidProductValues(price: number, oldPrice: number | null, stock: number): void {
  if (!Number.isFinite(price) || price <= 0) {
    throw new Error('O preço do produto deve ser maior que zero.');
  }

  if (oldPrice !== null && (!Number.isFinite(oldPrice) || oldPrice <= price)) {
    throw new Error('O preço antigo deve ser maior que o preço atual.');
  }

  if (!Number.isInteger(stock) || stock < 0) {
    throw new Error('O estoque deve ser um número inteiro maior ou igual a zero.');
  }
}

function assertCategoryExists(categoryId: number): void {
  if (!loadCategories().some((category) => category.id === categoryId)) {
    throw new Error('Categoria não encontrada.');
  }
}

/** `ignoreId` permite ignorar o próprio produto ao atualizar. */
function assertUniqueSku(products: readonly Product[], sku: string, ignoreId?: number): void {
  const normalizedSku = sku.trim().toLowerCase();

  assertNoDuplicate(
    products,
    (product) => product.id !== ignoreId && product.sku.toLowerCase() === normalizedSku,
    'Já existe um produto com este SKU.',
  );
}

function compareProducts(sortBy: ProductSortOption): (a: Product, b: Product) => number {
  switch (sortBy) {
    case 'newest':
      return (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    case 'priceAsc':
      return (a, b) => a.price - b.price;
    case 'priceDesc':
      return (a, b) => b.price - a.price;
    case 'rating':
      return (a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount;
    case 'name':
      return (a, b) => a.name.localeCompare(b.name, 'pt-BR');
    case 'featured':
    default:
      return (a, b) =>
        Number(b.isFeatured) - Number(a.isFeatured) || b.rating - a.rating || a.id - b.id;
  }
}

/** Lista produtos. Na loja, apenas ativos (e de categorias ativas); no admin, use `includeInactive`. */
export async function getProducts(query: ProductQuery = {}): Promise<Product[]> {
  const { categoryId, search, featuredOnly = false, includeInactive = false, sortBy = 'featured' } =
    query;

  const activeCategoryIds = new Set(
    loadCategories()
      .filter((category) => category.isActive)
      .map((category) => category.id),
  );
  const normalizedSearch = search ? normalizeText(search) : '';

  return loadProducts()
    .filter((product) => {
      if (!includeInactive && (!product.isActive || !activeCategoryIds.has(product.categoryId))) {
        return false;
      }

      if (categoryId !== undefined && product.categoryId !== categoryId) {
        return false;
      }

      if (featuredOnly && !product.isFeatured) {
        return false;
      }

      if (normalizedSearch) {
        const haystack = normalizeText(
          [
            product.name,
            product.shortDescription,
            product.sku,
            product.specs.brand,
            product.specs.model,
          ].join(' '),
        );

        return haystack.includes(normalizedSearch);
      }

      return true;
    })
    .sort(compareProducts(sortBy));
}

export async function getProductById(
  id: number,
  includeInactive = false,
): Promise<Product | null> {
  const product = loadProducts().find((item) => item.id === id);

  if (!product || (!includeInactive && !product.isActive)) {
    return null;
  }

  return product;
}

export async function getProductBySlug(
  slug: string,
  includeInactive = false,
): Promise<Product | null> {
  const product = loadProducts().find((item) => item.slug === slug);

  if (!product || (!includeInactive && !product.isActive)) {
    return null;
  }

  return product;
}

/** Produtos ativos da mesma categoria (exceto o próprio), para "Você também pode gostar". */
export async function getRelatedProducts(productId: number, limit = 4): Promise<Product[]> {
  const products = loadProducts();
  const current = products.find((item) => item.id === productId);

  if (!current) {
    return [];
  }

  return products
    .filter((item) => item.categoryId === current.categoryId && item.id !== current.id && item.isActive)
    .sort(compareProducts('featured'))
    .slice(0, limit);
}

export async function createProduct(input: ProductInput): Promise<Product> {
  const products = loadProducts();

  assertNotBlank(input.name, 'Informe o nome do produto.');
  assertCategoryExists(input.categoryId);
  assertValidProductValues(input.price, input.oldPrice, input.stock);

  const slug = resolveSlug(input.slug, input.name);

  assertPresent(slug, 'Não foi possível gerar o slug do produto.');
  assertNoDuplicate(
    products,
    (product) => product.slug === slug,
    'Já existe um produto com este slug.',
  );
  assertUniqueSku(products, input.sku);

  const id = generateNextId(products);
  const specsId = generateNextId(products.map((product) => product.specs));

  const product: Product = {
    ...input,
    id,
    slug,
    name: input.name.trim(),
    sku: input.sku.trim(),
    rating: 0,
    reviewCount: 0,
    specs: { ...input.specs, id: specsId, productId: id },
    createdAt: new Date().toISOString(),
  };

  saveProducts([...products, product]);
  return product;
}

export async function updateProduct(id: number, input: ProductUpdateInput): Promise<Product> {
  const products = loadProducts();
  const index = findIndexOrThrow(products, id, 'Produto não encontrado.');

  const current = products[index];
  const { specs: specsInput, ...fieldsInput } = input;
  const fields = removeUndefined(fieldsInput);
  const specsChanges = specsInput ? removeUndefined(specsInput) : {};

  const merged: Product = {
    ...current,
    ...fields,
    id: current.id,
    rating: current.rating,
    reviewCount: current.reviewCount,
    createdAt: current.createdAt,
    specs: { ...current.specs, ...specsChanges, id: current.specs.id, productId: current.id },
  };

  assertNotBlank(merged.name, 'Informe o nome do produto.');

  if (fields.categoryId !== undefined) {
    assertCategoryExists(merged.categoryId);
  }

  assertValidProductValues(merged.price, merged.oldPrice, merged.stock);

  let slug = merged.slug;

  if (fields.slug !== undefined) {
    slug = slugify(fields.slug);
    assertPresent(slug, 'Slug inválido.');
  }

  const updated: Product = { ...merged, slug };

  assertNoDuplicate(
    products,
    (product) => product.id !== id && product.slug === updated.slug,
    'Já existe um produto com este slug.',
  );
  assertUniqueSku(products, updated.sku, id);

  saveProducts(replaceAt(products, index, updated));
  return updated;
}

/** Exclui o produto e, em cascata, as avaliações dele (como um ON DELETE CASCADE). */
export async function deleteProduct(id: number): Promise<void> {
  const products = loadProducts();

  assertExists(products, id, 'Produto não encontrado.');

  saveProducts(removeById(products, id));
  removeReviewsByProduct(id);
}

/** Soma `delta` ao estoque (negativo para baixar). Falha se o estoque ficar negativo. */
export async function adjustProductStock(productId: number, delta: number): Promise<Product> {
  const products = loadProducts();
  const index = findIndexOrThrow(products, productId, 'Produto não encontrado.');

  const product = products[index];
  const nextStock = product.stock + delta;

  if (nextStock < 0) {
    throw new Error(`Estoque insuficiente para "${product.name}".`);
  }

  const updated: Product = { ...product, stock: nextStock };

  saveProducts(replaceAt(products, index, updated));
  return updated;
}