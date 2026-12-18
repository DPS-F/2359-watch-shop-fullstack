import { money, type Entity, type Row } from '../api';

type Props = {
  entity: Entity;
  rows: Row[];
  onEdit: (row: Row) => void;
};

export default function RecordsTable({ entity, rows, onEdit }: Props) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Название</th>
            {entity === 'watches' ? (
              <>
                <th>Бренд / категория</th>
                <th>Цена</th>
                <th>Наличие</th>
              </>
            ) : entity === 'brands' ? (
              <th>Страна</th>
            ) : null}
            <th>Действие</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <td className="muted">#{r.id}</td>
              <td>
                <strong>{r.name}</strong>
              </td>
              {'price' in r ? (
                <>
                  <td>
                    {r.brand.name}
                    <small className="muted block">{r.category.name}</small>
                  </td>
                  <td>{money(r.price)}</td>
                  <td>
                    <span className={r.stock ? 'badge' : 'badge out'}>
                      {r.stock ? `${r.stock} шт.` : 'Нет'}
                    </span>
                  </td>
                </>
              ) : 'country' in r ? (
                <td>{r.country}</td>
              ) : null}
              <td>
                <button className="edit" onClick={() => onEdit(r)}>
                  Изменить →
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
