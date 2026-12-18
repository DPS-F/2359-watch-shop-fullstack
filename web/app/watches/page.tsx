import { Catalog } from '../../components/Catalog';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Каталог часов' };
export default async function WatchesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const raw = await searchParams;
  const str = (v: string | string[] | undefined) => (typeof v === 'string' ? v : undefined);
  return (
    <>
      <div className="page-intro">
        <span className="eyebrow">КАТАЛОГ</span>
        <h1>Наручные часы</h1>
        <p>Выберите модель по характеру, механизму и стилю.</p>
      </div>
      <Catalog
        filters={{ q: str(raw.q), brandId: str(raw.brandId), categoryId: str(raw.categoryId) }}
      />
    </>
  );
}
