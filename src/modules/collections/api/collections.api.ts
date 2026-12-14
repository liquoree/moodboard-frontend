import { apiRequest, queryString } from '../../../shared/api/client.ts';
import type { Collection, CollectionsPage, CollectionCardsPage } from '../types/collection.types.ts';

export const collectionApi = {
  list: (offset = 0) => apiRequest<CollectionsPage>(`/collections${queryString({ offset, limit: 20 })}`),
  mine: (offset = 0) => apiRequest<CollectionsPage>(`/collections/mine${queryString({ offset, limit: 50 })}`),
  get: (id: string) => apiRequest<Collection>(`/collections/${id}`),
  cards: (id: string, offset = 0) =>
    apiRequest<CollectionCardsPage>(`/collections/${id}/cards${queryString({ offset, limit: 20 })}`),
  create: (title: string, is_public: boolean) =>
    apiRequest<Collection>('/collections', {
      method: 'POST',
      body: JSON.stringify({ title, is_public }),
    }),
  saveCard: (collectionId: string, cardId: string) =>
    apiRequest<Collection>(`/collections/${collectionId}/cards/${cardId}`, { method: 'PUT' }),
};

export const collectionManageApi = {
  update: (id: string, payload: { title?: string; is_public?: boolean }) =>
    apiRequest<Collection>(`/collections/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  remove: (id: string) => apiRequest<void>(`/collections/${id}`, { method: 'DELETE' }),
  removeCard: (id: string, cardId: string) =>
    apiRequest<void>(`/collections/${id}/cards/${cardId}`, { method: 'DELETE' }),
};
