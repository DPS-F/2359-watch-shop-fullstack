import Link from 'next/link';
import { api, type Brand, type Category, type Watch } from '../lib/api';
import { WatchCard } from './WatchCard';
import { Empty, Failure } from './CatalogStates';
import styles from './Catalog.module.css';

export type Filters = { q?: string; brandId?: string; categoryId?: string };
export async function Catalog({ filters = {} }: { filters?: Filters }) {
  const query = new URLSearchParams();
  if (filters.q) query.set('q', filters.q.slice(0, 100));
  if (
    filters.brandId &&
    /^[1-9]\d*$/.test(filters.brandId) &&
    Number(filters.brandId) <= 2147483647
  )
    query.set('brandId', filters.brandId);
  if (
    filters.categoryId &&
    /^[1-9]\d*$/.test(filters.categoryId) &&
    Number(filters.categoryId) <= 2147483647
  )
    query.set('categoryId', filters.categoryId);
  let watches: Watch[], brands: Brand[], categories: Category[];
  try {
    [watches, brands, categories] = await Promise.all([
      api<Watch[]>(`/watches?${query}`),
      api<Brand[]>('/brands'),
      api<Category[]>('/categories'),
    ]);
  } catch {
    return <Failure />;
  }
  return (
    <section id="catalog" className={styles.catalog}>
      <div className="section-heading">
        <div>
          <span className="eyebrow">КОЛЛЕКЦИЯ / 01</span>
          <h2>Найдите своё время.</h2>
        </div>
        <span className="muted">{watches.length} моделей</span>
      </div>
      <form className={styles.filters} action="/watches" method="get">
        <label>
          Поиск
          <input
            name="q"
            type="search"
            placeholder="Название или бренд"
            defaultValue={filters.q}
            maxLength={100}
          />
        </label>
        <label>
          Бренд
          <select name="brandId" defaultValue={filters.brandId || ''}>
            <option value="">Все бренды</option>
            {brands.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Категория
          <select name="categoryId" defaultValue={filters.categoryId || ''}>
            <option value="">Все категории</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <button className="button" type="submit">
          Найти →
        </button>
        <Link className="reset" href="/watches" prefetch={false}>
          Сбросить
        </Link>
      </form>
      {watches.length ? (
        <div className={styles.grid}>
          {watches.map((w) => (
            <WatchCard key={w.id} watch={w} />
          ))}
        </div>
      ) : (
        <Empty message="Часы не найдены" />
      )}
    </section>
  );
}
