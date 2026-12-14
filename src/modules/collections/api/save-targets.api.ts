import { apiRequest, queryString } from '@/shared/api/client';
import type { Collection, CollectionCardsPage } from '../types/collection.types';
import { collectionApi } from './collections.api';

export interface SaveTarget {
  collection: Collection;
  isSaved: boolean;
}

async function getAllCollections(): Promise<Collection[]> {
  const items: Collection[] = [];
  let offset = 0;

  while (true) {
    const page = await collectionApi.mine(offset);
    items.push(...page.items);
    offset += page.items.length;
    if (!page.items.length || offset >= page.total) return items;
  }
}

async function containsCard(collection: Collection, cardId: string): Promise<boolean> {
  if (collection.cards_count === 0) return false;

  let offset = 0;
  const limit = 50;
  while (true) {
    const page = await apiRequest<CollectionCardsPage>(
      `/collections/${collection.id}/cards${queryString({ offset, limit })}`,
    );
    if (page.items.some((card) => card.id === cardId)) return true;
    offset += page.items.length;
    if (!page.items.length || offset >= page.total) return false;
  }
}

export async function loadSaveTargets(cardId: string): Promise<SaveTarget[]> {
  const collections = await getAllCollections();
  const results: SaveTarget[] = new Array(collections.length);
  let next = 0;

  async function worker() {
    while (next < collections.length) {
      const index = next++;
      const collection = collections[index];
      if (!collection) continue;
      results[index] = { collection, isSaved: await containsCard(collection, cardId) };
    }
  }

  await Promise.all(Array.from({ length: Math.min(4, collections.length) }, () => worker()));
  return results;
}
