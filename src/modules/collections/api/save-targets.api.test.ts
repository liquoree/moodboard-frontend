import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Collection } from '../types/collection.types';
import { loadSaveTargets } from './save-targets.api';

const mocks = vi.hoisted(() => ({ mine: vi.fn(), apiRequest: vi.fn() }));
vi.mock('./collections.api', () => ({ collectionApi: { mine: mocks.mine } }));
vi.mock('@/shared/api/client', () => ({
  apiRequest: mocks.apiRequest,
  queryString: ({ offset, limit }: { offset: number; limit: number }) => `?offset=${offset}&limit=${limit}`,
}));

const collection: Collection = {
  id: 'first',
  owner_id: 'user',
  owner_username: 'author',
  title: 'Тест',
  is_public: false,
  cover_url: null,
  cards_count: 51,
  created_at: '2026-12-01T10:00:00Z',
};

beforeEach(() => vi.clearAllMocks());

describe('loadSaveTargets', () => {
  it('finds a saved card on a later page and checks every collection', async () => {
    mocks.mine.mockResolvedValue({ items: [collection, { ...collection, id: 'empty', cards_count: 0 }], total: 2 });
    mocks.apiRequest.mockImplementation(async (path: string) => {
      if (path.includes('offset=0')) {
        return { items: Array.from({ length: 50 }, (_, index) => ({ id: `other-${index}` })), total: 51 };
      }
      return { items: [{ id: 'card-1' }], total: 51 };
    });

    const result = await loadSaveTargets('card-1');
    expect(result).toEqual([
      { collection, isSaved: true },
      { collection: { ...collection, id: 'empty', cards_count: 0 }, isSaved: false },
    ]);
    expect(mocks.apiRequest).toHaveBeenCalledTimes(2);
    expect(mocks.apiRequest).toHaveBeenCalledWith('/collections/first/cards?offset=50&limit=50');
  });

  it('loads collection pages beyond the first batch', async () => {
    const many = Array.from({ length: 50 }, (_, index) => ({ ...collection, id: `id-${index}`, cards_count: 0 }));
    mocks.mine
      .mockResolvedValueOnce({ items: many, total: 51 })
      .mockResolvedValueOnce({ items: [{ ...collection, id: 'id-50', cards_count: 0 }], total: 51 });
    const result = await loadSaveTargets('card-1');
    expect(mocks.mine).toHaveBeenNthCalledWith(1, 0);
    expect(mocks.mine).toHaveBeenNthCalledWith(2, 50);
    expect(result).toHaveLength(51);
    expect(mocks.apiRequest).not.toHaveBeenCalled();
  });
});
