import Link from 'next/link';
import { Catalog } from '../components/Catalog';
export const dynamic = 'force-dynamic';
export default function HomePage() {
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow light">23:59 / WATCH STUDIO</span>
          <h1>
            Время —<br />
            искусство
            <br />
            <em>быть собой.</em>
          </h1>
          <p>
            Наручные часы с характером. От повседневной лаконичности до классики, которая не выходит
            из моды.
          </p>
          <Link href="/watches" className="button gold" prefetch={false}>
            Смотреть коллекцию ↗
          </Link>
        </div>
        <div className="hero-image">
          <img
            src="/watches/graphite.svg"
            width="480"
            height="460"
            alt="Графитовые часы, декоративная иллюстрация"
          />
          <span>01 / THE ART OF TIME</span>
        </div>
      </section>
      <div className="features">
        <span>01 &nbsp; Продуманный выбор</span>
        <span>02 &nbsp; Разные механизмы</span>
        <span>03 &nbsp; Актуальное наличие</span>
      </div>
      <Catalog />
    </>
  );
}
