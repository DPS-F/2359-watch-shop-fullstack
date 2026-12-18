import Link from 'next/link';

export function Empty({ message = 'Пока нет записей.' }: { message?: string }) {
  return (
    <div className="state">
      <span className="eyebrow">ПУСТО</span>
      <h2>{message}</h2>
      <p>Попробуйте изменить параметры или загляните позже.</p>
      <Link className="button secondary" href="/watches" prefetch={false}>
        В каталог
      </Link>
    </div>
  );
}
export function Failure() {
  return (
    <div className="state" role="alert">
      <span className="eyebrow">СЕРВИС ВРЕМЕННО НЕДОСТУПЕН</span>
      <h2>Не удалось загрузить данные</h2>
      <p>Проверьте соединение с сервером и обновите страницу.</p>
      <a className="button secondary" href="">
        Повторить запрос
      </a>
    </div>
  );
}
