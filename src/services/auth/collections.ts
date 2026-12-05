/**
 * VELOX — Helper de atualização imutável de listas.
 */

/** Cópia da lista com o item da posição `index` trocado (sem mutar a original). */
export function replaceAt<T>(items: readonly T[], index: number, item: T): T[] {
  return items.map((current, currentIndex) => (currentIndex === index ? item : current));
}