import Link from 'next/link';
import { price, type Watch } from '../lib/api';
import { WatchArt } from './WatchArt';
import styles from './Catalog.module.css';

export function WatchCard({ watch }: { watch: Watch }) {
  return (
    <article className={styles.card}>
      <Link href={`/watches/${watch.id}`} className={styles.picture} prefetch={false}>
        <WatchArt watch={watch} />
        <span className={styles.tag}>{watch.category.name}</span>
      </Link>
      <div className={styles.info}>
        <span className="eyebrow">
          {watch.brand.name} / {watch.diameter} мм
        </span>
        <h2>
          <Link href={`/watches/${watch.id}`} prefetch={false}>
            {watch.name}
          </Link>
        </h2>
        <p>{watch.movement} механизм</p>
        <div className={styles.bottom}>
          <strong>{price(watch.price)}</strong>
          <span className={watch.stock ? 'available' : 'unavailable'}>
            {watch.stock ? 'В наличии' : 'Нет в наличии'}
          </span>
        </div>
      </div>
    </article>
  );
}
