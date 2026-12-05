/**
 * VELOX — Catálogo: avaliações.
 *
 * Este arquivo não importa `products.ts` (é o contrário: `products.ts` usa
 * `removeReviewsByProduct` daqui), o que evita dependência circular.
 */

import type { Review } from '../../types';
import { removeUndefined } from '../../utils/helpers';
import { generateNextId } from '../storage';
import { hasDeliveredPurchase } from './orderRules';
import { loadProducts, loadReviews, saveProducts, saveReviews } from './repository';
import type { ReviewInput, ReviewUpdateInput } from './types';
import {
  assertNoDuplicate,
  findIndexOrThrow,
  removeById,
  replaceAt,
} from './validation';

/** Recalcula nota média e quantidade de avaliações do produto (campos agregados). */
function refreshProductRating(productId: number): void {
  const products = loadProducts();
  const index = products.findIndex((product) => product.id === productId);

  if (index === -1) {
    return;
  }

  const productReviews = loadReviews().filter((review) => review.productId === productId);
  const sum = productReviews.reduce((total, review) => total + review.rating, 0);
  const average = productReviews.length > 0 ? Math.round((sum / productReviews.length) * 10) / 10 : 0;

  saveProducts(
    replaceAt(products, index, {
      ...products[index],
      rating: average,
      reviewCount: productReviews.length,
    }),
  );
}

function assertValidReviewValues(rating: number, title: string, comment: string): void {
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    throw new Error('A nota deve ser um número inteiro de 1 a 5.');
  }

  if (!title.trim()) {
    throw new Error('Informe um título para a avaliação.');
  }

  if (!comment.trim()) {
    throw new Error('Escreva um comentário para a avaliação.');
  }
}

/** Retorna uma cópia ordenada (não altera a lista recebida). */
function sortReviewsByNewest(reviews: readonly Review[]): Review[] {
  return [...reviews].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime() || b.id - a.id,
  );
}

/** Remove as avaliações de um produto (cascata usada por `deleteProduct`). */
export function removeReviewsByProduct(productId: number): void {
  saveReviews(loadReviews().filter((review) => review.productId !== productId));
}

/** Todas as avaliações (admin). */
export async function getReviews(): Promise<Review[]> {
  return sortReviewsByNewest(loadReviews());
}

export async function getReviewsByProduct(productId: number): Promise<Review[]> {
  return sortReviewsByNewest(loadReviews().filter((review) => review.productId === productId));
}

export async function getReviewsByUser(userId: number): Promise<Review[]> {
  return sortReviewsByNewest(loadReviews().filter((review) => review.userId === userId));
}

/** Cria uma avaliação (uma por usuário/produto). A compra é verificada pelos pedidos entregues. */
export async function createReview(input: ReviewInput): Promise<Review> {
  const reviews = loadReviews();

  if (!loadProducts().some((product) => product.id === input.productId)) {
    throw new Error('Produto não encontrado.');
  }

  assertValidReviewValues(input.rating, input.title, input.comment);
  assertNoDuplicate(
    reviews,
    (review) => review.productId === input.productId && review.userId === input.userId,
    'Você já avaliou este produto.',
  );

  const review: Review = {
    ...input,
    id: generateNextId(reviews),
    title: input.title.trim(),
    comment: input.comment.trim(),
    isVerifiedPurchase: hasDeliveredPurchase(input.userId, input.productId),
    createdAt: new Date().toISOString(),
  };

  saveReviews([...reviews, review]);
  refreshProductRating(review.productId);
  return review;
}

/** Atualiza uma avaliação. Se `requesterId` for informado, ele precisa ser o autor. */
export async function updateReview(
  id: number,
  input: ReviewUpdateInput,
  requesterId?: number,
): Promise<Review> {
  const reviews = loadReviews();
  const index = findIndexOrThrow(reviews, id, 'Avaliação não encontrada.');
  const current = reviews[index];

  if (requesterId !== undefined && current.userId !== requesterId) {
    throw new Error('Você não tem permissão para editar esta avaliação.');
  }

  const changes = removeUndefined(input);

  const updated: Review = {
    ...current,
    ...changes,
    id,
    title: changes.title !== undefined ? changes.title.trim() : current.title,
    comment: changes.comment !== undefined ? changes.comment.trim() : current.comment,
  };

  assertValidReviewValues(updated.rating, updated.title, updated.comment);

  saveReviews(replaceAt(reviews, index, updated));
  refreshProductRating(updated.productId);
  return updated;
}

/** Exclui uma avaliação. Se `requesterId` for informado, ele precisa ser o autor. */
export async function deleteReview(id: number, requesterId?: number): Promise<void> {
  const reviews = loadReviews();
  const review = reviews.find((item) => item.id === id);

  if (!review) {
    throw new Error('Avaliação não encontrada.');
  }

  if (requesterId !== undefined && review.userId !== requesterId) {
    throw new Error('Você não tem permissão para excluir esta avaliação.');
  }

  saveReviews(removeById(reviews, id));
  refreshProductRating(review.productId);
}