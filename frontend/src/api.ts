import type { Challenge, NewChallenge } from './types';

const BASE = '/api/challenges';

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init?.headers },
  });

  if (!res.ok) {
    // По контракту ошибки приходят как { "error": "..." }
    const body = await res.json().catch(() => null);
    throw new Error(body?.error ?? `HTTP ${res.status}`);
  }

  return res.status === 204 ? (undefined as T) : res.json();
}

export const api = {
  list: () => request<Challenge[]>(BASE),
  create: (data: NewChallenge) =>
    request<Challenge>(BASE, { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: NewChallenge) =>
    request<Challenge>(`${BASE}/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  remove: (id: number) => request<void>(`${BASE}/${id}`, { method: 'DELETE' }),
};
