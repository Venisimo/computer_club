import { API_URL } from '../config.js';

export async function request<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body !== undefined ? JSON.stringify(body) : undefined
  });

  const result = await res.json().catch(() => ({ message: `HTTP ${res.status}` }));
  
  if (!res.ok) {
    const err: any = new Error(result.message);
    err.status = res.status;
    throw err;
  }
  
  return result;
}