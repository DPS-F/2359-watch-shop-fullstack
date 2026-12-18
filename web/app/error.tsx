'use client';
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <section className="state" role="alert">
      <h1>Что-то пошло не так</h1>
      <p>Попробуйте повторить запрос.</p>
      <button className="button" onClick={reset}>
        Повторить
      </button>
    </section>
  );
}
