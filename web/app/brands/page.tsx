import Link from 'next/link';
import { api, type Brand } from '../../lib/api';
import { Empty, Failure } from '../../components/CatalogStates';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Бренды' };
export default async function BrandsPage() {
  let rows: Brand[];
  try {
    rows = await api<Brand[]>('/brands');
  } catch {
    return <Failure />;
  }
  return (
    <>
      <div className="page-intro">
        <span className="eyebrow">МАСТЕРА ВРЕМЕНИ</span>
        <h1>Бренды</h1>
        <p>У каждого бренда свой взгляд на время.</p>
      </div>
      {rows.length ? (
        <div className="directory">
          {rows.map((b) => (
            <article id={`brand-${b.id}`} key={b.id}>
              <span className="eyebrow">{b.country}</span>
              <h2>{b.name}</h2>
              <p>{b.description}</p>
              <Link className="button secondary" href={`/watches?brandId=${b.id}`} prefetch={false}>
                Смотреть часы ↗
              </Link>
            </article>
          ))}
        </div>
      ) : (
        <Empty message="Брендов пока нет" />
      )}
    </>
  );
}
