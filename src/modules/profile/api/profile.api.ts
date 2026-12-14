import { apiRequest } from '../../../shared/api/client.ts';
import type { Profile } from '../types/profile.types.ts';

export type PrivateProfile = Profile & { email: string };

export const profileApi = {
  get: (username: string) => apiRequest<Profile>(`/users/${encodeURIComponent(username)}`),
  me: () => apiRequest<PrivateProfile>('/users/me'),
  update: (payload: { username: string; bio: string | null }) =>
    apiRequest<PrivateProfile>('/users/me', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  avatar: (file: File) => {
    const body = new FormData();
    body.append('image', file);
    return apiRequest<PrivateProfile>('/users/me/avatar', { method: 'PUT', body });
  },
};
