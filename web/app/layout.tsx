import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';
export const metadata: Metadata = {
  title: { default: '23:59 — Искусство точного времени', template: '%s | 23:59' },
  description: 'Каталог наручных часов, брендов и коллекций.',
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body>
        <div className="topline">КАТАЛОГ ЧАСОВ / С УВАЖЕНИЕМ К ВРЕМЕНИ</div>
        <header className="header">
          <div className="container nav">
            <Link href="/" className="logo" prefetch={false}>
              23<span>:</span>59<small>WATCH STUDIO</small>
            </Link>
            <nav aria-label="Основная навигация">
              <Link href="/watches" prefetch={false}>
                Часы
              </Link>
              <Link href="/brands" prefetch={false}>
                Бренды
              </Link>
              <Link href="/categories" prefetch={false}>
                Категории
              </Link>
            </nav>
            <span className="nav-note">
              СОЗДАНО ДЛЯ ТЕХ,
              <br />
              КТО ЦЕНИТ МОМЕНТ
            </span>
          </div>
        </header>
        <main className="container">{children}</main>
        <footer>
          <div className="container footer">
            <div>
              <Link href="/" className="logo">
                23<span>:</span>59
              </Link>
              <p>Искусство точного времени.</p>
            </div>
            <span>Учебный проект · Демонстрационные модели и цены</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
