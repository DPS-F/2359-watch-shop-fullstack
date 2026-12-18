import type { Watch } from '../lib/api';
import styles from './Catalog.module.css';

export function WatchArt({ watch, priority = false }: { watch: Watch; priority?: boolean }) {
  return (
    <img
      className={styles.art}
      src={`/watches/${watch.image}.svg`}
      alt={`Иллюстрация модели ${watch.name}`}
      width="480"
      height="460"
      loading={priority ? 'eager' : 'lazy'}
    />
  );
}
