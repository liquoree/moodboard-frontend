import { apiRequest, queryString } from '../../../shared/api/client.ts';
import type { Card, CardPage, LikeState } from '../types/card.types.ts';

import type { CardFilters } from '../types/card.types.ts';

export const cardApi = {
  list: (filters: CardFilters = {}) => apiRequest<CardPage>(`/cards${queryString(filters)}`),
  byTag: (name: string, cursor?: string) =>
    apiRequest<CardPage>(`/tags/${encodeURIComponent(name)}/cards${queryString({ cursor, limit: 20 })}`),
  get: (id: string) => apiRequest<Card>(`/cards/${id}`),
  mine: (cursor?: string) => apiRequest<CardPage>(`/cards/mine${queryString({ cursor, limit: 20 })}`),
  liked: (cursor?: string) => apiRequest<CardPage>(`/cards/liked${queryString({ cursor, limit: 20 })}`),
  like: (id: string) => apiRequest<LikeState>(`/cards/${id}/like`, { method: 'PUT' }),
  unlike: (id: string) => apiRequest<LikeState>(`/cards/${id}/like`, { method: 'DELETE' }),
  likeState: (id: string) => apiRequest<LikeState>(`/cards/${id}/like`),
};

export const cardManageApi = {
  create: (data: FormData) => apiRequest<Card>('/cards', { method: 'POST', body: data }),
  update: (id: string, data: { title: string; description: string | null; tags: string[] }) =>
    apiRequest<Card>(`/cards/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  remove: (id: string) => apiRequest<void>(`/cards/${id}`, { method: 'DELETE' }),
};
