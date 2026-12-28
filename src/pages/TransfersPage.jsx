import { useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import { useLocalStorage } from '../hooks/useLocalStorage.js';
import { useToast } from '../context/ToastContext.jsx';
import { STORAGE_KEYS } from '../lib/storage.js';
import { formatSize, formatDateTime, cx } from '../lib/format.js';

export default function TransfersPage() {
  const { toast } = useToast();
  const [rawHistory, setHistory] = useLocalStorage(STORAGE_KEYS.transfers, [], Array.isArray);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const history = (Array.isArray(rawHistory) ? rawHistory : []).filter(
    (item) => item && typeof item === 'object' && item.name,
  );
  const doneCount = history.filter((item) => item.status === 'done').length;
  const canceledCount = history.filter((item) => item.status === 'canceled').length;

  const clearHistory = () => {
    setHistory([]);
    setConfirmOpen(false);
    toast('История передач очищена', 'info');
  };

  return (
    <div className="page transfers-page">
      <div className="container">
        <header className="page-head">
          <div className="page-head__main">
            <h1>Передачи</h1>
            <p className="page-head__lead">История копирования и загрузки файлов в демо-режиме.</p>
          </div>
          <div className="page-head__aside">
            <Link to="/" className="btn btn--primary">
              <Icon name="layers" size={17} />
              Открыть проводник
            </Link>
          </div>
        </header>

        {history.length === 0 ? (
          <div className="card empty-state">
            <span className="empty-state__icon">
              <Icon name="zap" size={28} />
            </span>
            <h3>История передач пуста</h3>
            <p>Скопируйте файл между панелями в проводнике — операция появится здесь.</p>
            <Link to="/" className="btn btn--secondary">
              Перейти в проводник
            </Link>
          </div>
        ) : (
          <section className="card history-card" aria-labelledby="history-title">
            <div className="history-card__head">
              <div>
                <h2 id="history-title">Журнал операций</h2>
                <p className="history-card__summary">
                  Всего: {history.length} · завершено: {doneCount} · отменено: {canceledCount}
                </p>
              </div>
              <button type="button" className="btn btn--sm btn--ghost" onClick={() => setConfirmOpen(true)}>
                <Icon name="trash" size={15} />
                Очистить историю
              </button>
            </div>

            <ul className="history-list">
              {history.map((item) => {
                const isDone = item.status === 'done';
                return (
                  <li className="history-item" key={item.id}>
                    <span className={cx('history-item__icon', isDone ? 'is-done' : 'is-canceled')}>
                      <Icon name={item.action === 'upload' ? 'upload' : isDone ? 'copy' : 'close'} size={16} />
                    </span>
                    <div className="history-item__main">
                      <strong className="history-item__name">{item.name}</strong>
                      <span className="history-item__route">
                        {item.fromLabel} <Icon name="arrowRight" size={12} /> {item.toLabel}
                      </span>
                    </div>
                    <span className="history-item__size">{formatSize(item.total ?? item.size)}</span>
                    <span className={cx('badge', isDone ? 'badge--ok' : 'badge--neutral')}>
                      {isDone ? 'Завершено' : 'Отменено'}
                    </span>
                    <time className="history-item__date" dateTime={new Date(item.finishedAt || 0).toISOString()}>
                      {formatDateTime(item.finishedAt)}
                    </time>
                  </li>
                );
              })}
            </ul>
          </section>
        )}
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Очистить историю?"
        text="Записи о завершённых и отменённых операциях будут удалены."
        confirmLabel="Очистить"
        danger
        onConfirm={clearHistory}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
