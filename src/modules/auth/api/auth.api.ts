import { apiRequest } from '../../../shared/api/client.ts';
import type { User } from '../types/user.types.ts';

import type { LoginPayload, RegisterPayload, AuthToken } from '../types/auth.types.ts';

export const authApi = {
  login: (payload: LoginPayload) =>
    apiRequest<AuthToken>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  register: (payload: RegisterPayload) =>
    apiRequest<Omit<User, 'email'>>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  me: () => apiRequest<User>('/auth/me'),
};
