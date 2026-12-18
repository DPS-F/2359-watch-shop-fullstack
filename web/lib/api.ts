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
export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
export async function api<T>(path: string): Promise<T> {
  const base = process.env.API_URL || 'http://localhost:4000/api';
  const response = await fetch(`${base}${path}`, {
    cache: 'no-store',
    signal: AbortSignal.timeout(6000),
  });
  if (!response.ok) throw new ApiError(response.status, `API: ${response.status}`);
  return response.json() as Promise<T>;
}
export const price = (value: number) =>
  new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    maximumFractionDigits: 0,
  }).format(value);
