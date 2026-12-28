import { useEffect, useState } from 'react';
import Icon from '../components/Icon.jsx';
import Field from '../components/Field.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import { DEFAULT_SETTINGS, useSettings } from '../context/SettingsContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { validateSettings } from '../lib/validators.js';
import { STORAGE_KEYS, removeStorage, storageUsage } from '../lib/storage.js';
import { formatSize } from '../lib/format.js';

const THEME_OPTIONS = [
  { value: 'dark', label: 'Тёмная' },
  { value: 'light', label: 'Светлая' },
  { value: 'system', label: 'Как в системе' },
];

const CONFIRM_CONTENT = {
  fs: {
    title: 'Сбросить проводник?',
    text: 'Созданные папки, скопированные и загруженные файлы будут удалены.',
    confirmLabel: 'Сбросить',
    success: 'Демо-проводник сброшен',
  },
  devices: {
    title: 'Сбросить список устройств?',
    text: 'Список вернётся к двум демо-устройствам.',
    confirmLabel: 'Сбросить',
    success: 'Список устройств сброшен',
  },
  transfers: {
    title: 'Очистить историю передач?',
    text: 'Записи о завершённых и отменённых операциях будут удалены.',
    confirmLabel: 'Очистить',
    success: 'История передач очищена',
  },
  all: {
    title: 'Удалить все данные приложения?',
    text: 'Файлы, устройства, история передач и настройки будут сброшены к значениям по умолчанию.',
    confirmLabel: 'Удалить все данные',
    success: 'Все данные приложения сброшены',
  },
};

const STORAGE_ROWS = [
  { key: STORAGE_KEYS.fs, label: 'Файлы проводника', action: 'fs', button: 'Сбросить' },
  { key: STORAGE_KEYS.devices, label: 'Устройства', action: 'devices', button: 'Сбросить' },
  { key: STORAGE_KEYS.transfers, label: 'История передач', action: 'transfers', button: 'Очистить' },
  { key: STORAGE_KEYS.settings, label: 'Настройки', action: null, button: '' },
];

function rowSize(key) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? formatSize(new Blob([raw]).size) : '0 Б';
  } catch {
    return '—';
  }
}

export default function SettingsPage() {
  const { toast } = useToast();
  const { settings, updateSettings, resetSettings } = useSettings();

  const [form, setForm] = useState(settings);
  const [errors, setErrors] = useState({});
  const [attempted, setAttempted] = useState(false);
  const [savedAt, setSavedAt] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null);
  const [usage, setUsage] = useState(() => storageUsage());
  const [storageVersion, setStorageVersion] = useState(0);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const updateField = (name, value) => {
    const next = { ...form, [name]: value };
    setForm(next);
    if (attempted) setErrors(validateSettings(next));
    if (savedAt) setSavedAt(null);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setAttempted(true);
    const nextErrors = validateSettings(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      window.requestAnimationFrame(() => {
        document.querySelector('#settings-form [aria-invalid="true"]')?.focus();
      });
      return;
    }
    const normalized = { theme: form.theme, showHidden: Boolean(form.showHidden) };
    updateSettings(normalized);
    setForm(normalized);
    setAttempted(false);
    setSavedAt(Date.now());
    setUsage(storageUsage());
    setStorageVersion((value) => value + 1);
    toast('Настройки сохранены', 'success');
  };

  const handleResetSettings = () => {
    resetSettings();
    setForm({ ...DEFAULT_SETTINGS });
    setErrors({});
    setAttempted(false);
    setSavedAt(null);
    setUsage(storageUsage());
    setStorageVersion((value) => value + 1);
    toast('Настройки сброшены', 'info');
  };

  const handleConfirm = () => {
    if (!confirmAction) return;
    const content = CONFIRM_CONTENT[confirmAction];
    if (confirmAction === 'fs') removeStorage(STORAGE_KEYS.fs);
    if (confirmAction === 'devices') removeStorage(STORAGE_KEYS.devices);
    if (confirmAction === 'transfers') removeStorage(STORAGE_KEYS.transfers);
    if (confirmAction === 'all') {
      removeStorage(STORAGE_KEYS.fs);
      removeStorage(STORAGE_KEYS.devices);
      removeStorage(STORAGE_KEYS.transfers);
      resetSettings();
    }
    setUsage(storageUsage());
    setStorageVersion((value) => value + 1);
    setConfirmAction(null);
    toast(content.success, 'success');
  };

  const confirmContent = confirmAction ? CONFIRM_CONTENT[confirmAction] : null;
  const savedTime = savedAt
    ? new Date(savedAt).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
    : '';

  return (
    <div className="page settings-page">
      <div className="container">
        <header className="page-head">
          <div className="page-head__main">
            <h1>Настройки</h1>
            <p className="page-head__lead">Тема, скрытые файлы и данные в браузере.</p>
          </div>
        </header>

        <div className="settings-layout">
          <section className="card form-card" aria-labelledby="settings-title">
            <div className="form-card__head">
              <span className="form-card__icon">
                <Icon name="settings" size={20} />
              </span>
              <div>
                <h2 id="settings-title">Интерфейс</h2>
                <p>Применяется после сохранения.</p>
              </div>
            </div>

            <form id="settings-form" className="form" onSubmit={handleSubmit} noValidate>
              <Field label="Тема оформления" htmlFor="set-theme" error={errors.theme} required>
                <select
                  id="set-theme"
                  name="theme"
                  className="select"
                  value={form.theme}
                  onChange={(event) => updateField('theme', event.target.value)}
                  aria-invalid={Boolean(errors.theme)}
                  aria-describedby={errors.theme ? 'set-theme-error' : undefined}
                  required
                >
                  {THEME_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </Field>

              <div className="switch-list">
                <label className="switch-row">
                  <span className="switch-row__text">
                    <strong>Показывать скрытые файлы</strong>
                    <small>Элементы, имя которых начинается с точки</small>
                  </span>
                  <input
                    type="checkbox"
                    checked={Boolean(form.showHidden)}
                    onChange={(event) => updateField('showHidden', event.target.checked)}
                  />
                  <span className="switch" aria-hidden="true" />
                </label>
              </div>

              <div className="form-actions">
                <button type="submit" className="btn btn--primary">
                  <Icon name="check" size={17} />
                  Сохранить
                </button>
                <button type="button" className="btn btn--ghost" onClick={handleResetSettings}>
                  <Icon name="reset" size={16} />
                  Сбросить
                </button>
                {savedAt && (
                  <span className="form-saved" role="status">
                    <Icon name="check" size={15} />
                    Сохранено в {savedTime}
                  </span>
                )}
              </div>
            </form>
          </section>

          <section className="card storage-card" aria-labelledby="storage-title">
            <div className="form-card__head">
              <span className="form-card__icon form-card__icon--violet">
                <Icon name="database" size={20} />
              </span>
              <div>
                <h2 id="storage-title">Данные в браузере</h2>
                <p key={storageVersion}>
                  Занято: {formatSize(usage)} · localStorage
                </p>
              </div>
            </div>

            <ul className="storage-list">
              {STORAGE_ROWS.map((row) => (
                <li key={row.key} className="storage-row">
                  <div className="storage-row__info">
                    <code>{row.key}</code>
                    <span>{row.label}</span>
                  </div>
                  <div className="storage-row__side">
                    <span className="storage-row__size">{rowSize(row.key)}</span>
                    {row.action && (
                      <button
                        type="button"
                        className="btn btn--xs btn--ghost"
                        onClick={() => setConfirmAction(row.action)}
                      >
                        {row.button}
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>

            <button
              type="button"
              className="btn btn--danger-ghost btn--block"
              onClick={() => setConfirmAction('all')}
            >
              <Icon name="trash" size={16} />
              Удалить все данные приложения
            </button>
          </section>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(confirmAction)}
        title={confirmContent?.title || ''}
        text={confirmContent?.text || ''}
        confirmLabel={confirmContent?.confirmLabel || 'Подтвердить'}
        danger
        onConfirm={handleConfirm}
        onCancel={() => setConfirmAction(null)}
      />
    </div>
  );
}
