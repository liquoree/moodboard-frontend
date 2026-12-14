const defaultApiUrl = 'http://127.0.0.1:8000';
const tokenKey = 'moodboard.access_token';

export const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL || defaultApiUrl).replace(/\/+$/, '');

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export function getAccessToken(): string | null {
  return sessionStorage.getItem(tokenKey);
}

export function saveAccessToken(token: string): void {
  sessionStorage.setItem(tokenKey, token);
}

export function clearAccessToken(): void {
  sessionStorage.removeItem(tokenKey);
}

export function mediaUrl(path?: string | null): string {
  if (!path) return '';
  if (/^https?:\/\//i.test(path)) return path;
  return new URL(path.startsWith('/') ? path : `/${path}`, apiBaseUrl).toString();
}

export function queryString(params: Record<string, string | number | undefined | null>): string {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') query.set(key, String(value));
  }
  return query.size ? `?${query}` : '';
}

export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  const token = getAccessToken();
  if (token) headers.set('Authorization', `Bearer ${token}`);
  if (options.body && !(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  let response: Response;
  try {
    response = await fetch(`${apiBaseUrl}${path}`, { ...options, headers });
  } catch {
    throw new ApiError(0, 'network_error', 'Не удалось подключиться к API. Проверьте запуск бэкенда.');
  }

  if (!response.ok) {
    const body: unknown = await response.json().catch(() => null);
    const detail = body && typeof body === 'object' && 'detail' in body ? body.detail : null;
    const code =
      detail && typeof detail === 'object' && 'code' in detail && typeof detail.code === 'string'
        ? detail.code
        : 'request_failed';
    const message =
      response.status === 401
        ? 'Необходимо войти в аккаунт.'
        : response.status === 404
          ? 'Запрошенный ресурс не найден.'
          : response.status === 409
            ? 'Такие данные уже используются.'
            : response.status === 422
              ? 'Проверьте правильность заполнения формы.'
              : `Ошибка сервера (${response.status}).`;
    throw new ApiError(response.status, code, message);
  }

  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}
