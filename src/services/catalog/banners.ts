/**
 * VELOX — Catálogo: banners.
 */

import type { Banner } from '../../types';
import { removeUndefined } from '../../utils/helpers';
import { generateNextId } from '../storage';
import { loadBanners, saveBanners } from './repository';
import type { BannerInput, BannerQuery } from './types';
import { assertExists, assertNotBlank, findIndexOrThrow, removeById, replaceAt } from './validation';

export async function getBanners(query: BannerQuery = {}): Promise<Banner[]> {
  const { position, includeInactive = false } = query;

  return loadBanners()
    .filter((banner) => (includeInactive || banner.isActive) && (!position || banner.position === position))
    .sort((a, b) => a.displayOrder - b.displayOrder || a.id - b.id);
}

export async function getBannerById(id: number): Promise<Banner | null> {
  return loadBanners().find((banner) => banner.id === id) ?? null;
}

export async function createBanner(input: BannerInput): Promise<Banner> {
  const banners = loadBanners();

  assertNotBlank(input.title, 'Informe o título do banner.');

  const banner: Banner = { ...input, id: generateNextId(banners), title: input.title.trim() };

  saveBanners([...banners, banner]);
  return banner;
}

export async function updateBanner(id: number, input: Partial<BannerInput>): Promise<Banner> {
  const banners = loadBanners();
  const index = findIndexOrThrow(banners, id, 'Banner não encontrado.');

  const updated: Banner = { ...banners[index], ...removeUndefined(input), id };

  assertNotBlank(updated.title, 'Informe o título do banner.');

  saveBanners(replaceAt(banners, index, updated));
  return updated;
}

export async function deleteBanner(id: number): Promise<void> {
  const banners = loadBanners();

  assertExists(banners, id, 'Banner não encontrado.');

  saveBanners(removeById(banners, id));
}