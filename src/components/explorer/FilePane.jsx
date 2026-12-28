import Icon from '../Icon.jsx';
import { KIND_ICONS } from '../../data/demo.js';
import { formatSize, formatDate, cx, countLabel } from '../../lib/format.js';

const COLUMNS = [
  { key: 'name', label: 'Имя' },
  { key: 'size', label: 'Размер' },
  { key: 'mtime', label: 'Изменено' },
];

function ariaSort(sort, key) {
  if (sort.key !== key) return 'none';
  return sort.dir === 1 ? 'ascending' : 'descending';
}

export default function FilePane({
  side,
  title,
  subtitle,
  icon,
  entries,
  crumbs,
  sort,
  selected,
  onSort,
  onOpen,
  onToggleSelect,
  onSelectRow,
  onClearSelection,
  onNavigate,
  onUp,
  onRefresh,
  onUpload,
  onCopySelected,
  copyLabel,
  canUp,
  refreshing,
  dragOver,
  onRowDragStart,
  onDragEnd,
  onDragOver,
  onDragLeave,
  onDrop,
  emptyMessage,
}) {
  const selectedNames = entries.filter((entry) => selected.has(entry.name)).map((entry) => entry.name);

  return (
    <section
      className={cx('pane', dragOver && 'is-drag-over')}
      aria-label={`Панель «${title}»`}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
    >
      <header className="pane__head">
        <div className="pane__title-wrap">
          <span className={`pane__icon pane__icon--${side}`}>
            <Icon name={icon} size={20} />
          </span>
          <div className="pane__titles">
            <h2 className="pane__title">{title}</h2>
            <p className="pane__subtitle">{subtitle}</p>
          </div>
        </div>
        <div className="pane__actions">
          <button
            type="button"
            className="icon-btn"
            onClick={onUp}
            disabled={!canUp}
            aria-label="Перейти на уровень выше"
            title="На уровень выше"
          >
            <Icon name="arrowUp" size={17} />
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={onRefresh}
            aria-label="Обновить список"
            title="Обновить список"
          >
            <Icon name="refresh" size={17} className={refreshing ? 'spin' : ''} />
          </button>
          <button type="button" className="btn btn--sm btn--secondary" onClick={onUpload} title="Загрузить файл в эту панель">
            <Icon name="upload" size={15} />
            <span className="pane__upload-label">Загрузить</span>
          </button>
        </div>
      </header>

      <nav className="crumbs" aria-label={`Путь в панели «${title}»`}>
        {crumbs.map((crumb, index) => {
          const isLast = index === crumbs.length - 1;
          return (
            <span className="crumbs__item" key={`${crumb.label}-${index}`}>
              {index > 0 && <Icon name="chevronRight" size={13} className="crumbs__sep" />}
              {isLast ? (
                <span className="crumb crumb--current" aria-current="location">
                  {crumb.label}
                </span>
              ) : (
                <button type="button" className="crumb" onClick={() => onNavigate(crumb.path)}>
                  {crumb.label}
                </button>
              )}
            </span>
          );
        })}
      </nav>

      <div className="pane__bar">
        {selectedNames.length > 0 ? (
          <>
            <span className="pane__bar-count">Выбрано: {selectedNames.length}</span>
            <button type="button" className="btn btn--sm btn--primary" onClick={() => onCopySelected(selectedNames)}>
              {side === 'phone' && <Icon name="arrowLeft" size={14} />}
              {copyLabel}
              {side === 'local' && <Icon name="arrowRight" size={14} />}
            </button>
            <button type="button" className="btn btn--sm btn--ghost" onClick={onClearSelection}>
              Снять выбор
            </button>
          </>
        ) : (
          <span className="pane__bar-count">
            {entries.length ? countLabel(entries.length, ['элемент', 'элемента', 'элементов']) : 'Пусто'}
          </span>
        )}
      </div>

      <div className="pane__table-wrap">
        <table className="files-table">
          <thead>
            <tr>
              <th className="files-table__check" scope="col">
                <span className="sr-only">Выбор</span>
              </th>
              {COLUMNS.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  className={`col-${column.key}`}
                  aria-sort={ariaSort(sort, column.key)}
                >
                  <button type="button" className="sort-btn" onClick={() => onSort(column.key)}>
                    <span>{column.label}</span>
                    <span className="sort-btn__icon" aria-hidden="true">
                      {sort.key === column.key ? (sort.dir === 1 ? '▲' : '▼') : '↕'}
                    </span>
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {entries.length === 0 ? (
              <tr>
                <td colSpan={4} className="files-table__empty">
                  <div className="empty-inline">
                    <Icon name={side === 'phone' ? 'smartphone' : 'folderOpen'} size={26} />
                    <p>{emptyMessage}</p>
                  </div>
                </td>
              </tr>
            ) : (
              entries.map((entry) => {
                const isFolder = entry.type === 'folder';
                const isSelected = selected.has(entry.name);
                return (
                  <tr
                    key={entry.name}
                    className={cx('file-row', isSelected && 'is-selected')}
                    aria-selected={isSelected}
                    tabIndex={0}
                    draggable
                    onDragStart={(event) => onRowDragStart(event, entry)}
                    onDragEnd={onDragEnd}
                    onClick={(event) => {
                      if (event.target.closest('button, input')) return;
                      onSelectRow(entry.name, event.ctrlKey || event.metaKey || event.shiftKey);
                    }}
                    onDoubleClick={(event) => {
                      if (event.target.closest('button, input')) return;
                      onOpen(entry);
                    }}
                    onKeyDown={(event) => {
                      if (event.target !== event.currentTarget) return;
                      if (event.key === 'Enter') {
                        event.preventDefault();
                        onOpen(entry);
                      } else if (event.key === ' ') {
                        event.preventDefault();
                        onToggleSelect(entry.name);
                      }
                    }}
                  >
                    <td className="files-table__check">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => onToggleSelect(entry.name)}
                        onClick={(event) => event.stopPropagation()}
                        onDoubleClick={(event) => event.stopPropagation()}
                        aria-label={`Выбрать «${entry.name}»`}
                      />
                    </td>
                    <td className="files-table__name">
                      <span className="name-cell">
                        <span className={`file-icon file-icon--${isFolder ? 'folder' : entry.kind}`}>
                          <Icon name={isFolder ? 'folder' : KIND_ICONS[entry.kind] || 'file'} size={17} />
                        </span>
                        <span className="name-cell__text" title={entry.name}>
                          {entry.name}
                        </span>
                        {isFolder && (
                          <button
                            type="button"
                            className="row-open"
                            onClick={(event) => {
                              event.stopPropagation();
                              onOpen(entry);
                            }}
                            onDoubleClick={(event) => event.stopPropagation()}
                            aria-label={`Открыть папку «${entry.name}»`}
                            title="Открыть папку"
                          >
                            <Icon name="chevronRight" size={15} />
                          </button>
                        )}
                      </span>
                    </td>
                    <td className="col-size">{isFolder ? '—' : formatSize(entry.size)}</td>
                    <td className="col-mtime">{formatDate(entry.mtime)}</td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {dragOver && (
        <div className="pane__drop-overlay" aria-hidden="true">
          <span className="pane__drop-icon">
            <Icon name="copy" size={22} />
          </span>
          <span>Отпустите, чтобы скопировать в «{title}»</span>
        </div>
      )}
    </section>
  );
}
