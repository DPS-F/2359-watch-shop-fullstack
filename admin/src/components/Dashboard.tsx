import { useEffect, useState } from 'react';
import {
  api,
  errorText,
  type Watch,
  type Brand,
  type Category,
  type Entity,
  type Row,
} from '../api';
import { sections, entityFromHash } from '../catalog';
import type { LoadState } from '../types';
import Editor from './Editor';
import RecordsTable from './RecordsTable';

export default function Dashboard({ token, onLogout }: { token: string; onLogout: () => void }) {
  const [entity, setEntity] = useState<Entity>(entityFromHash);
  const [query, setQuery] = useState('');
  const [load, setLoad] = useState<LoadState>({ status: 'loading' });
  const [revision, setRevision] = useState(0);
  const [editor, setEditor] = useState<{ row: Row | null } | null>(null);
  const [notice, setNotice] = useState('');
  useEffect(() => {
    const controller = new AbortController();
    setLoad({ status: 'loading' });
    const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(10000)]);
    Promise.all([
      api<Watch[]>('/watches', { signal }),
      api<Brand[]>('/brands', { signal }),
      api<Category[]>('/categories', { signal }),
    ])
      .then(([watches, brands, categories]) => {
        if (!controller.signal.aborted)
          setLoad({ status: 'ready', data: { watches, brands, categories } });
      })
      .catch((e) => {
        if (!controller.signal.aborted) setLoad({ status: 'error', message: errorText(e) });
      });
    return () => controller.abort();
  }, [revision]);
  useEffect(() => {
    const change = () => {
      setEntity(entityFromHash());
      setEditor(null);
      setQuery('');
      setNotice('');
    };
    window.addEventListener('hashchange', change);
    return () => window.removeEventListener('hashchange', change);
  }, []);
  function go(next: Entity) {
    setEntity(next);
    setEditor(null);
    setQuery('');
    setNotice('');
    window.location.hash = next;
  }
  const data = load.status === 'ready' ? load.data : null;
  const allRows: Row[] = data ? data[entity] : [];
  const search = query.toLowerCase();
  const rows = allRows.filter((row) => {
    const brandName = 'price' in row ? row.brand.name : '';
    return `${row.name} ${brandName}`.toLowerCase().includes(search);
  });

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="logo">
          23<span>:</span>59<small>BACK OFFICE</small>
        </div>
        <div className="menu-label">УПРАВЛЕНИЕ КАТАЛОГОМ</div>
        <nav aria-label="Разделы">
          {(Object.keys(sections) as Entity[]).map((k) => (
            <button
              key={k}
              className={entity === k ? 'active' : ''}
              aria-current={entity === k ? 'page' : undefined}
              onClick={() => go(k)}
            >
              <span>{sections[k].icon}</span>
              {sections[k].title}
              {data && <small>{data[k].length}</small>}
            </button>
          ))}
        </nav>
        <div className="side-bottom">
          <a href="http://localhost:3000" target="_blank" rel="noreferrer">
            Публичный сайт ↗
          </a>
          <button onClick={onLogout}>Выйти</button>
        </div>
      </aside>
      <main className="workspace">
        <header className="top">
          <span>Каталог / {sections[entity].title}</span>
          <div className="editor-status">
            <span className="dot" /> Редактор
          </div>
        </header>
        <div className="content">
          <div className="heading">
            <div>
              <span className="eyebrow">
                УПРАВЛЕНИЕ / 0{Object.keys(sections).indexOf(entity) + 1}
              </span>
              <h1>{sections[entity].title}</h1>
              <p>{sections[entity].hint}</p>
            </div>
            <button
              className="primary"
              disabled={!data}
              onClick={() => {
                setEditor({ row: null });
                setNotice('');
              }}
            >
              + Добавить {sections[entity].singular}
            </button>
          </div>
          {data && (
            <div className="stats">
              {(Object.keys(sections) as Entity[]).map((k) => (
                <button key={k} onClick={() => go(k)}>
                  <span>{sections[k].title}</span>
                  <strong>{data[k].length}</strong>
                </button>
              ))}
            </div>
          )}
          {notice && (
            <p className="notice" role="status">
              ✓ {notice}. Публичный сайт покажет изменения при новом запросе.
            </p>
          )}
          {editor && data && (
            <Editor
              key={`${entity}-${editor.row?.id ?? 'new'}`}
              entity={entity}
              row={editor.row}
              data={data}
              token={token}
              onClose={() => setEditor(null)}
              onSaved={(message) => {
                setEditor(null);
                setNotice(message);
                setRevision((n) => n + 1);
              }}
            />
          )}
          <section className="panel">
            <div className="toolbar">
              <label className="search">
                Поиск по названию
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Введите название…"
                />
              </label>
              <button
                className="ghost"
                onClick={() => {
                  setEditor(null);
                  setRevision((n) => n + 1);
                }}
              >
                ↻ Обновить
              </button>
            </div>
            {load.status === 'loading' && (
              <p className="state" role="status">
                Загрузка записей…
              </p>
            )}
            {load.status === 'error' && (
              <div className="state" role="alert">
                <h3>Ошибка загрузки</h3>
                <p>{load.message}</p>
                <button className="primary" onClick={() => setRevision((n) => n + 1)}>
                  Повторить
                </button>
              </div>
            )}
            {data &&
              (rows.length ? (
                <RecordsTable
                  entity={entity}
                  rows={rows}
                  onEdit={(row) => {
                    setEditor({ row });
                    setNotice('');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                />
              ) : (
                <div className="state">
                  <h3>Записей нет</h3>
                  <p>{query ? 'Измените поисковый запрос.' : 'Создайте первую запись.'}</p>
                  {!query && (
                    <button className="primary" onClick={() => setEditor({ row: null })}>
                      Добавить
                    </button>
                  )}
                </div>
              ))}
            <div className="table-footer">
              {data ? `Показано: ${rows.length} из ${data[entity].length}` : '—'}{' '}
              <span>REST API / PostgreSQL</span>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
