import Link from 'next/link';
import { api, price, type Brand, type Category, type Watch } from '../lib/api';
import styles from './Catalog.module.css';

export function WatchArt({watch,priority=false}:{watch:Watch;priority?:boolean}){
  return <img className={styles.art} src={`/watches/${watch.image}.svg`} alt={`Иллюстрация модели ${watch.name}`} width="480" height="460" loading={priority?'eager':'lazy'}/>;
}
export function WatchCard({watch}:{watch:Watch}){
  return <article className={styles.card}>
    <Link href={`/watches/${watch.id}`} className={styles.picture} prefetch={false}><WatchArt watch={watch}/><span className={styles.tag}>{watch.category.name}</span></Link>
    <div className={styles.info}><span className="eyebrow">{watch.brand.name} / {watch.diameter} мм</span><h2><Link href={`/watches/${watch.id}`} prefetch={false}>{watch.name}</Link></h2><p>{watch.movement} механизм</p><div className={styles.bottom}><strong>{price(watch.price)}</strong><span className={watch.stock?'available':'unavailable'}>{watch.stock?'В наличии':'Нет в наличии'}</span></div></div>
  </article>;
}
export function Empty({message='Пока нет записей.'}:{message?:string}){return <div className="state"><span className="eyebrow">ПУСТО</span><h2>{message}</h2><p>Попробуйте изменить параметры или загляните позже.</p><Link className="button secondary" href="/watches" prefetch={false}>В каталог</Link></div>;}
export function Failure(){return <div className="state" role="alert"><span className="eyebrow">СЕРВИС ВРЕМЕННО НЕДОСТУПЕН</span><h2>Не удалось загрузить данные</h2><p>Проверьте соединение с сервером и обновите страницу.</p><a className="button secondary" href="">Повторить запрос</a></div>;}
export type Filters = {q?:string;brandId?:string;categoryId?:string};
export async function Catalog({filters={}}:{filters?:Filters}){
  const query = new URLSearchParams();
  if(filters.q)query.set('q',filters.q.slice(0,100));
  if(filters.brandId && /^[1-9]\d*$/.test(filters.brandId) && Number(filters.brandId)<=2147483647)query.set('brandId',filters.brandId);
  if(filters.categoryId && /^[1-9]\d*$/.test(filters.categoryId) && Number(filters.categoryId)<=2147483647)query.set('categoryId',filters.categoryId);
  let watches:Watch[],brands:Brand[],categories:Category[];
  try { [watches,brands,categories]=await Promise.all([api<Watch[]>(`/watches?${query}`),api<Brand[]>('/brands'),api<Category[]>('/categories')]); }
  catch {return <Failure/>;}
  return <section id="catalog" className={styles.catalog}>
    <div className="section-heading"><div><span className="eyebrow">КОЛЛЕКЦИЯ / 01</span><h2>Найдите своё время.</h2></div><span className="muted">{watches.length} моделей</span></div>
    <form className={styles.filters} action="/watches" method="get"><label>Поиск<input name="q" type="search" placeholder="Название или бренд" defaultValue={filters.q} maxLength={100}/></label><label>Бренд<select name="brandId" defaultValue={filters.brandId||''}><option value="">Все бренды</option>{brands.map(b=><option key={b.id} value={b.id}>{b.name}</option>)}</select></label><label>Категория<select name="categoryId" defaultValue={filters.categoryId||''}><option value="">Все категории</option>{categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label><button className="button" type="submit">Найти →</button><Link className="reset" href="/watches" prefetch={false}>Сбросить</Link></form>
    {watches.length?<div className={styles.grid}>{watches.map(w=><WatchCard key={w.id} watch={w}/>)}</div>:<Empty message="Часы не найдены"/>}
  </section>;
}
