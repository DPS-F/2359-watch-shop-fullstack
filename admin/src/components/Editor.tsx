import { useState, type FormEvent } from 'react';
import { api, ApiError, errorText, type Entity, type Row } from '../api';
import { sections, images, movements } from '../catalog';
import type { Data } from '../types';

type Values = {
  name: string;
  description: string;
  country: string;
  price: string;
  stock: string;
  movement: string;
  diameter: string;
  image: string;
  brandId: string;
  categoryId: string;
};
function initialValues(row: Row | null): Values {
  const watch = row && 'price' in row ? row : null;
  return {
    name: row?.name || '',
    description: row?.description || '',
    country: row && 'country' in row ? row.country : '',
    price: watch ? String(watch.price) : '',
    stock: watch ? String(watch.stock) : '0',
    movement: watch?.movement || movements[0],
    diameter: watch ? String(watch.diameter) : '40',
    image: watch?.image || 'graphite',
    brandId: watch ? String(watch.brandId) : '',
    categoryId: watch ? String(watch.categoryId) : '',
  };
}
function buildPayload(entity: Entity, values: Values) {
  const base = { name: values.name, description: values.description };

  if (entity === 'watches') {
    return {
      ...base,
      price: Number(values.price),
      stock: Number(values.stock),
      movement: values.movement,
      diameter: Number(values.diameter),
      image: values.image,
      brandId: Number(values.brandId),
      categoryId: Number(values.categoryId),
    };
  }

  if (entity === 'brands') {
    return { ...base, country: values.country };
  }

  return base;
}

export default function Editor({
  entity,
  row,
  data,
  token,
  onClose,
  onSaved,
}: {
  entity: Entity;
  row: Row | null;
  data: Data;
  token: string;
  onClose: () => void;
  onSaved: (message: string) => void;
}) {
  const [values, setValues] = useState(() => initialValues(row));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [issues, setIssues] = useState<Record<string, string>>({});
  const updateField = (field: keyof Values, value: string) => {
    setValues((v) => ({ ...v, [field]: value }));
    setIssues((i) => ({ ...i, [field]: '' }));
  };
  const field = (
    key: keyof Values,
    label: string,
    type = 'text',
    extra: { min?: number; max?: number; maxLength?: number } = {},
  ) => (
    <label>
      {label}
      <input
        required
        type={type}
        value={values[key]}
        onChange={(e) => updateField(key, e.target.value)}
        {...extra}
        aria-invalid={Boolean(issues[key])}
      />
      {issues[key] && <small className="field-error">{issues[key]}</small>}
    </label>
  );
  const select = (
    key: keyof Values,
    label: string,
    options: (string | [string, string])[],
    placeholder?: string,
  ) => (
    <label>
      {label}
      <select
        required
        value={values[key]}
        onChange={(e) => updateField(key, e.target.value)}
        aria-invalid={Boolean(issues[key])}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((o) =>
          typeof o === 'string' ? (
            <option key={o}>{o}</option>
          ) : (
            <option key={o[0]} value={o[0]}>
              {o[1]}
            </option>
          ),
        )}
      </select>
      {issues[key] && <small className="field-error">{issues[key]}</small>}
    </label>
  );
  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    setIssues({});
    const body = buildPayload(entity, values);
    try {
      await api(`/${entity}${row ? `/${row.id}` : ''}`, {
        method: row ? 'PATCH' : 'POST',
        body,
        token,
      });
      onSaved(row ? 'Изменения сохранены' : 'Запись создана');
    } catch (e) {
      setError(errorText(e));
      if (e instanceof ApiError)
        setIssues(Object.fromEntries(e.issues.map((i) => [i.field, i.message])));
    } finally {
      setBusy(false);
    }
  }
  const blocked = entity === 'watches' && (!data.brands.length || !data.categories.length);
  return (
    <section className="editor" aria-labelledby="editor-title">
      <div className="editor-head">
        <div>
          <span className="eyebrow">{row ? `ЗАПИСЬ #${row.id}` : 'НОВАЯ ЗАПИСЬ'}</span>
          <h2 id="editor-title">
            {row ? 'Редактирование' : `Добавить ${sections[entity].singular}`}
          </h2>
        </div>
        <button className="ghost" onClick={onClose} disabled={busy}>
          Закрыть ×
        </button>
      </div>
      <form onSubmit={submit}>
        <fieldset disabled={busy}>
          {blocked && (
            <div className="alert">Сначала создайте хотя бы один бренд и одну категорию.</div>
          )}
          {field('name', 'Название', 'text', { maxLength: entity === 'watches' ? 100 : 80 })}
          {entity === 'brands' && field('country', 'Страна', 'text', { maxLength: 80 })}
          <label>
            Описание
            <textarea
              required
              rows={4}
              maxLength={2000}
              value={values.description}
              onChange={(e) => updateField('description', e.target.value)}
              aria-invalid={Boolean(issues.description)}
            />
            {issues.description && <small className="field-error">{issues.description}</small>}
          </label>
          {entity === 'watches' && (
            <div className="form-grid">
              {field('price', 'Цена, ₽', 'number', { min: 1, max: 100000000 })}
              {field('stock', 'Количество, шт.', 'number', { min: 0, max: 100000 })}
              {select('movement', 'Механизм', movements)}
              {field('diameter', 'Диаметр, мм', 'number', { min: 20, max: 60 })}
              {select(
                'brandId',
                'Бренд',
                data.brands.map((b) => [String(b.id), b.name]),
                'Выберите бренд',
              )}
              {select(
                'categoryId',
                'Категория',
                data.categories.map((c) => [String(c.id), c.name]),
                'Выберите категорию',
              )}
              {select(
                'image',
                'Иллюстрация',
                images.map((i) => [i[0], i[1]]),
              )}
            </div>
          )}
          {error && (
            <div className="alert" role="alert">
              {error}
              {issues[''] && ` — ${issues['']}`}
            </div>
          )}
          <div className="form-actions">
            <button className="primary" disabled={busy || blocked} type="submit">
              {busy ? 'Сохраняем…' : 'Сохранить'}
            </button>
            <button type="button" className="ghost" disabled={busy} onClick={onClose}>
              Отмена
            </button>
          </div>
        </fieldset>
      </form>
    </section>
  );
}
