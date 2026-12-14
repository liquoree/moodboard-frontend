import { setTimeout as sleep } from 'node:timers/promises';

export const apiUrl = (process.env.API_URL || 'http://127.0.0.1:8000').replace(/\/+$/, '');

export class ApiCheckError extends Error {
  constructor(message, status = 0, body = null) {
    super(message);
    this.name = 'ApiCheckError';
    this.status = status;
    this.body = body;
  }
}

export function ensure(condition, message) {
  if (!condition) throw new Error(message);
}

export function createClient(baseUrl = apiUrl, accessToken = null) {
  const base = baseUrl.replace(/\/+$/, '');

  async function request(path, { method = 'GET', body, token = accessToken, headers = {}, timeout = 10000 } = {}) {
    const requestHeaders = new Headers(headers);
    if (token) requestHeaders.set('Authorization', `Bearer ${token}`);
    if (body && !(body instanceof FormData) && !requestHeaders.has('Content-Type')) {
      requestHeaders.set('Content-Type', 'application/json');
    }

    let response;
    try {
      response = await fetch(`${base}${path}`, {
        method,
        headers: requestHeaders,
        body: body && !(body instanceof FormData) && typeof body !== 'string' ? JSON.stringify(body) : body,
        signal: AbortSignal.timeout(timeout),
      });
    } catch (error) {
      throw new ApiCheckError(`Нет соединения с ${base}${path}: ${error.message}`);
    }

    const contentType = response.headers.get('content-type') || '';
    const payload =
      response.status === 204
        ? null
        : contentType.includes('application/json')
          ? await response.json().catch(() => null)
          : await response.text().catch(() => null);

    if (!response.ok) {
      const details = payload && typeof payload === 'object' ? JSON.stringify(payload) : String(payload || '');
      throw new ApiCheckError(`${method} ${path}: HTTP ${response.status} ${details}`.trim(), response.status, payload);
    }
    return payload;
  }

  return { request, withToken: (token) => createClient(base, token) };
}

export async function awaitReady(client, { attempts = 15, delay = 1000 } = {}) {
  let lastError;
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      const health = await client.request('/health/ready', { timeout: 5000 });
      ensure(health?.status === 'ok', 'GET /health/ready вернул неожиданный ответ');
      return;
    } catch (error) {
      lastError = error;
      if (attempt < attempts) await sleep(delay);
    }
  }
  throw new Error(`Бэкенд не готов: ${lastError?.message}`);
}

export function verifyPage(page, title) {
  ensure(page && Array.isArray(page.items), `${title}: поле items должно быть массивом`);
  return page;
}

export function printStep(label) {
  process.stdout.write(`OK  ${label}\n`);
}
