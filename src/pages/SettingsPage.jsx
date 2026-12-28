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
  { value: 'system', label: 'Системная' },
];

const CONFIRM_CONTENT = {
  fs: {
    title: 'Сбросить проводник?',
    text: 'Созданные папки, скопированные и загруженные файлы будут удалены.',
    confirmLabel: 'Сбросить',
    success: 'Демо-проводник сброшен',
  },
  devices: {
    title: 'Сбросить устройства?',
    text: 'Список вернётся к двум демо-устройствам.',
    confirmLabel: 'Сбросить',
    success: 'Список устройств сброшен',
  },
  transfers: {
    title: 'Очистить историю?',
    text: 'Записи о завершённых и отменённых передачах будут удалены.',
    confirmLabel: 'Очистить',
    success: 'История передач очищена',
  },
  all: {
    title: 'Удалить все данные?',
    text: 'Файлы, устройства, история передач и настройки будут сброшены.',
    confirmLabel: 'Удалить',
    success: 'Все данные сброшены',
  },
};

const STORAGE_ROWS = [
  { key: STORAGE_KEYS.fs, label: 'Проводник', action: 'fs', button: 'Сбросить' },
  { key: STORAGE_KEYS.devices, label: 'Устройства', action: 'devices', button: 'Сбросить' },
  { key: STORAGE_KEYS.transfers, label: 'Передачи', action: 'transfers', button: 'Очистить' },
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
        <div className="view-head">
          <h1>Настройки</h1>
        </div>

        <div className="settings-layout">
          <section className="card form-card" aria-labelledby="settings-title">
            <h2 id="settings-title" className="card-title">
              Интерфейс
            </h2>

            <form id="settings-form" className="form" onSubmit={handleSubmit} noValidate>
              <Field label="Тема" htmlFor="set-theme" error={errors.theme} required>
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
                  <Icon name="check" size={15} />
                  Сохранить
                </button>
                <button type="button" className="btn btn--ghost" onClick={handleResetSettings}>
                  Сбросить
                </button>
                {savedAt && (
                  <span className="form-saved" role="status">
                    <Icon name="check" size={14} />
                    Сохранено в {savedTime}
                  </span>
                )}
              </div>
            </form>
          </section>

          <section className="card storage-card" aria-labelledby="storage-title">
            <h2 id="storage-title" className="card-title">
              Данные
            </h2>
            <p className="card-subtitle" key={storageVersion}>
              localStorage · {formatSize(usage)}
            </p>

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
              className="btn btn--danger-ghost btn--sm btn--block"
              onClick={() => setConfirmAction('all')}
            >
              <Icon name="trash" size={14} />
              Удалить все данные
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
