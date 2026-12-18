import Link from 'next/link';
import { api, type Category } from '../../lib/api';
import { Empty, Failure } from '../../components/CatalogStates';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Категории' };
export default async function CategoriesPage() {
  let rows: Category[];
  try {
    rows = await api<Category[]>('/categories');
  } catch {
    return <Failure />;
  }
  return (
    <>
      <div className="page-intro">
        <span className="eyebrow">КОЛЛЕКЦИИ</span>
        <h1>Категории</h1>
        <p>Выберите стиль, который подходит именно вам.</p>
      </div>
      {rows.length ? (
        <div className="directory">
          {rows.map((c) => (
            <article key={c.id} id={`category-${c.id}`}>
              <span className="eyebrow">КОЛЛЕКЦИЯ</span>
              <h2>{c.name}</h2>
              <p>{c.description}</p>
              <Link
                className="button secondary"
                href={`/watches?categoryId=${c.id}`}
                prefetch={false}
              >
                Смотреть часы ↗
              </Link>
            </article>
          ))}
        </div>
      ) : (
        <Empty message="Категорий пока нет" />
      )}
    </>
  );
}
