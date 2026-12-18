import Link from 'next/link';
import { notFound } from 'next/navigation';
import { api, ApiError, price, type Watch } from '../../../lib/api';
import { WatchArt } from '../../../components/WatchArt';
import { Failure } from '../../../components/CatalogStates';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Модель часов' };
export default async function WatchDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[1-9]\d*$/.test(id) || Number(id) > 2147483647) notFound();
  let watch: Watch;
  try {
    watch = await api<Watch>(`/watches/${id}`);
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) notFound();
    return <Failure />;
  }
  return (
    <>
      <div className="crumb">
        <Link href="/watches" prefetch={false}>
          ← Все часы
        </Link>
        <span>/</span>
        {watch.name}
      </div>
      <article className="detail">
        <div className="detail-image">
          <WatchArt watch={watch} priority />
        </div>
        <div className="detail-copy">
          <span className="eyebrow">
            {watch.brand.name} / {watch.category.name}
          </span>
          <h1>{watch.name}</h1>
          <p className="detail-price">{price(watch.price)}</p>
          <p className={watch.stock ? 'available' : 'unavailable'}>
            {watch.stock ? `В наличии: ${watch.stock} шт.` : 'Нет в наличии'}
          </p>
          <p className="description">{watch.description}</p>
          <dl className="specs">
            <div>
              <dt>Механизм</dt>
              <dd>{watch.movement}</dd>
            </div>
            <div>
              <dt>Диаметр корпуса</dt>
              <dd>{watch.diameter} мм</dd>
            </div>
            <div>
              <dt>Бренд</dt>
              <dd>
                <Link href={`/brands#brand-${watch.brand.id}`} prefetch={false}>
                  {watch.brand.name}
                </Link>
              </dd>
            </div>
            <div>
              <dt>Страна бренда</dt>
              <dd>{watch.brand.country}</dd>
            </div>
            <div>
              <dt>Категория</dt>
              <dd>
                <Link href={`/categories#category-${watch.category.id}`} prefetch={false}>
                  {watch.category.name}
                </Link>
              </dd>
            </div>
          </dl>
          <Link className="button secondary" href="/watches" prefetch={false}>
            Продолжить выбор →
          </Link>
        </div>
      </article>
      <section className="related">
        <div>
          <span className="eyebrow">О БРЕНДЕ</span>
          <h2>{watch.brand.name}</h2>
          <p>{watch.brand.description}</p>
        </div>
        <div>
          <span className="eyebrow">О КАТЕГОРИИ</span>
          <h2>{watch.category.name}</h2>
          <p>{watch.category.description}</p>
        </div>
      </section>
    </>
  );
}
