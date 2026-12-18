export type Brand = { id: number; name: string; country: string; description: string };
export type Category = { id: number; name: string; description: string };
export type Watch = {
  id: number;
  name: string;
  description: string;
  price: number;
  stock: number;
  movement: string;
  diameter: number;
  image: string;
  brandId: number;
  categoryId: number;
  brand: Brand;
  category: Category;
};
export type Entity = 'watches' | 'brands' | 'categories';
export type Row = Watch | Brand | Category;
export type FieldIssue = { field: string; message: string };
export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public issues: FieldIssue[] = [],
  ) {
    super(message);
  }
}
const base = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';
export async function api<T>(
  path: string,
  opts: { method?: string; body?: unknown; token?: string; signal?: AbortSignal } = {},
): Promise<T> {
  const headers: Record<string, string> = {};
  if (opts.body !== undefined) headers['Content-Type'] = 'application/json';
  if (opts.token) headers.Authorization = `Bearer ${opts.token}`;
  const res = await fetch(`${base}${path}`, {
    method: opts.method || 'GET',
    headers,
    body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
    signal: opts.signal || AbortSignal.timeout(10000),
    cache: 'no-store',
  });
  const data = await res.json();
  if (!res.ok) throw new ApiError(res.status, data.message || 'Ошибка сервера', data.issues || []);
  return data as T;
}
export function errorText(error: unknown) {
  return error instanceof ApiError
    ? error.message
    : 'Не удалось связаться с API. Проверьте запуск сервера.';
}
export const money = (n: number) =>
  new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    maximumFractionDigits: 0,
  }).format(n);
