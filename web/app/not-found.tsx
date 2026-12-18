import Link from 'next/link';
export default function NotFound() {
  return (
    <section className="state">
      <span className="eyebrow">404</span>
      <h1>Страница не найдена</h1>
      <p>Возможно, такой модели уже нет в каталоге.</p>
      <Link href="/watches" className="button">
        Вернуться к часам
      </Link>
    </section>
  );
}
