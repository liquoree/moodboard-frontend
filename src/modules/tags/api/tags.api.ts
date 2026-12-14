import { apiRequest, queryString } from '../../../shared/api/client.ts';
import type { Tag } from '../types/tag.types.ts';

export const tagApi = {
  list: (q = '', limit = 50) => apiRequest<Tag[]>(`/tags${queryString({ q, limit })}`),
};
