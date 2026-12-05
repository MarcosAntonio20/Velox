/**
 * VELOX — Helpers internos de validação, normalização e atualização imutável
 * compartilhados pelos serviços de catálogo (não fazem parte da API pública).
 */

import { slugify } from '../../utils/helpers';

/** Lança erro quando o texto está vazio ou só tem espaços (não altera o valor). */
export function assertNotBlank(value: string, message: string): void {
  if (!value.trim()) {
    throw new Error(message);
  }
}

/** Lança erro quando o valor já normalizado (slug, código...) está vazio. */
export function assertPresent(value: string, message: string): void {
  if (!value) {
    throw new Error(message);
  }
}

/** Lança erro quando algum item da lista satisfaz `isDuplicate` (slug, SKU, código...). */
export function assertNoDuplicate<T>(
  items: readonly T[],
  isDuplicate: (item: T) => boolean,
  message: string,
): void {
  if (items.some(isDuplicate)) {
    throw new Error(message);
  }
}

/** Retorna o índice do item com o `id` ou lança erro de "não encontrado". */
export function findIndexOrThrow<T extends { id: number }>(
  items: readonly T[],
  id: number,
  notFoundMessage: string,
): number {
  const index = items.findIndex((item) => item.id === id);

  if (index === -1) {
    throw new Error(notFoundMessage);
  }

  return index;
}

/** Lança erro de "não encontrado" quando não há item com o `id`. */
export function assertExists<T extends { id: number }>(
  items: readonly T[],
  id: number,
  notFoundMessage: string,
): void {
  findIndexOrThrow(items, id, notFoundMessage);
}

/** Cópia da lista com o item da posição `index` trocado (sem mutar a original). */
export function replaceAt<T>(items: readonly T[], index: number, item: T): T[] {
  return items.map((current, currentIndex) => (currentIndex === index ? item : current));
}

/** Cópia da lista sem o item com o `id` informado. */
export function removeById<T extends { id: number }>(items: readonly T[], id: number): T[] {
  return items.filter((item) => item.id !== id);
}

/** Slug informado (se não estiver em branco) ou gerado a partir do nome. */
export function resolveSlug(preferredSlug: string | undefined, fallbackName: string): string {
  return slugify(preferredSlug && preferredSlug.trim() ? preferredSlug : fallbackName);
}

/** Código de cupom normalizado: sem espaços nas pontas e em maiúsculas. */
export function normalizeCode(code: string): string {
  return code.trim().toUpperCase();
}