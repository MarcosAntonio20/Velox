/**
 * VELOX — Catálogo: categorias.
 */

import type { Category } from '../../types';
import { removeUndefined, slugify } from '../../utils/helpers';
import { generateNextId } from '../storage';
import { loadCategories, loadProducts, saveCategories } from './repository';
import type { CategoryInput } from './types';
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

export async function getCategories(includeInactive = false): Promise<Category[]> {
  return loadCategories()
    .filter((category) => includeInactive || category.isActive)
    .sort((a, b) => a.id - b.id);
}

export async function getCategoryById(id: number): Promise<Category | null> {
  return loadCategories().find((category) => category.id === id) ?? null;
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  return loadCategories().find((category) => category.slug === slug) ?? null;
}

export async function createCategory(input: CategoryInput): Promise<Category> {
  const categories = loadCategories();

  assertNotBlank(input.name, 'Informe o nome da categoria.');

  const slug = resolveSlug(input.slug, input.name);

  assertPresent(slug, 'Não foi possível gerar o slug da categoria.');
  assertNoDuplicate(
    categories,
    (category) => category.slug === slug,
    'Já existe uma categoria com este slug.',
  );

  const category: Category = {
    ...input,
    id: generateNextId(categories),
    name: input.name.trim(),
    slug,
  };

  saveCategories([...categories, category]);
  return category;
}

export async function updateCategory(
  id: number,
  input: Partial<CategoryInput>,
): Promise<Category> {
  const categories = loadCategories();
  const index = findIndexOrThrow(categories, id, 'Categoria não encontrada.');

  const fields = removeUndefined(input);
  const merged: Category = { ...categories[index], ...fields, id };

  assertNotBlank(merged.name, 'Informe o nome da categoria.');

  const slug = fields.slug !== undefined ? slugify(fields.slug) : merged.slug;

  assertPresent(slug, 'Slug inválido.');

  const updated: Category = { ...merged, slug };

  assertNoDuplicate(
    categories,
    (category) => category.id !== id && category.slug === updated.slug,
    'Já existe uma categoria com este slug.',
  );

  saveCategories(replaceAt(categories, index, updated));
  return updated;
}

/** Bloqueia a exclusão enquanto houver produtos na categoria (como um ON DELETE RESTRICT). */
export async function deleteCategory(id: number): Promise<void> {
  const categories = loadCategories();

  assertExists(categories, id, 'Categoria não encontrada.');

  if (loadProducts().some((product) => product.categoryId === id)) {
    throw new Error('Esta categoria possui produtos. Mova ou exclua os produtos antes de removê-la.');
  }

  saveCategories(removeById(categories, id));
}