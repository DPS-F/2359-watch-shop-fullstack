import type { Watch, Brand, Category } from './api';

export type Data = { watches: Watch[]; brands: Brand[]; categories: Category[] };
export type LoadState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; data: Data };
