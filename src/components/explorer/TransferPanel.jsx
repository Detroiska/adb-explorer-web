import Icon from '../Icon.jsx';
import { formatSize, cx } from '../../lib/format.js';

export default function TransferPanel({ transfers, onCancel, onClearFinished }) {
  if (!transfers.length) return null;

  const running = transfers.filter((item) => item.status === 'running');
  const finished = transfers.length - running.length;
  const items = [...transfers].reverse();

  return (
    <section className="transfers" aria-label="Передачи">
      <header className="transfers__head">
        <div className="transfers__title-wrap">
          <span className="transfers__icon">
            <Icon name="zap" size={17} />
          </span>
          <div>
            <h2 className="transfers__title">Передачи</h2>
            <p className="transfers__summary" aria-live="polite">
              {running.length > 0
                ? `Выполняется: ${running.length} · завершено: ${finished}`
                : `Завершено: ${finished}`}
            </p>
          </div>
        </div>
        <button
          type="button"
          className="btn btn--sm btn--ghost"
          onClick={onClearFinished}
          disabled={finished === 0}
        >
          <Icon name="trash" size={14} />
          Очистить завершённые
        </button>
      </header>

      <ul className="transfers__list">
        {items.map((item) => {
          const percent = Math.min(100, Math.round((item.transferred / item.total) * 100));
          const statusText =
            item.status === 'running'
              ? `${formatSize(Math.min(item.transferred, item.total))} из ${formatSize(item.total)} · ${percent}%`
              : item.status === 'done'
                ? `Готово · ${formatSize(item.total)}`
                : item.status === 'canceled'
                  ? 'Отменено'
                  : 'Ошибка';
          return (
            <li key={item.id} className={cx('transfer', `transfer--${item.status}`)}>
              <div className="transfer__top">
                <span className="transfer__name" title={item.name}>
                  <Icon name={item.action === 'upload' ? 'upload' : 'copy'} size={14} />
                  {item.name}
                </span>
                {item.status === 'running' ? (
                  <button type="button" className="btn btn--xs btn--ghost" onClick={() => onCancel(item.id)}>
                    Отменить
                  </button>
                ) : (
                  <span className={`transfer__status transfer__status--${item.status}`}>
                    {item.status === 'done' && <Icon name="check" size={13} />}
                    {statusText}
                  </span>
                )}
              </div>
              <p className="transfer__route">
                {item.fromLabel} <Icon name="arrowRight" size={12} /> {item.toLabel}
              </p>
              <div
                className="transfer__bar"
                role="progressbar"
                aria-label={`Передача «${item.name}»`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={percent}
              >
                <span
                  className={cx('transfer__fill', item.status === 'running' && 'is-running')}
                  style={{ width: item.status === 'running' ? `${percent}%` : '100%' }}
                />
              </div>
              {item.status === 'running' && <p className="transfer__percent">{statusText}</p>}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
