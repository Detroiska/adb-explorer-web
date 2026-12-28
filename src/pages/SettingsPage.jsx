import { useEffect, useState } from 'react';
import Icon from '../components/Icon.jsx';
import Field from '../components/Field.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import { DEFAULT_SETTINGS, useSettings } from '../context/SettingsContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { validateSettings } from '../lib/validators.js';
import { STORAGE_KEYS, removeStorage, storageUsage } from '../lib/storage.js';
import { formatSize, cx } from '../lib/format.js';

const THEME_OPTIONS = [
  { value: 'dark', label: 'Тёмная' },
  { value: 'light', label: 'Светлая' },
  { value: 'system', label: 'Как в системе' },
];

const CONFIRM_CONTENT = {
  fs: {
    title: 'Сбросить демо-проводник?',
    text: 'Созданные папки, скопированные и загруженные файлы будут удалены. При следующем открытии проводника демо-файлы восстановятся в исходном виде.',
    confirmLabel: 'Сбросить проводник',
    success: 'Демо-проводник сброшен',
  },
  devices: {
    title: 'Сбросить список устройств?',
    text: 'Список вернётся к двум демо-устройствам. Добавленные вручную устройства будут удалены.',
    confirmLabel: 'Сбросить устройства',
    success: 'Список устройств сброшен',
  },
  feedback: {
    title: 'Очистить историю обращений?',
    text: 'Все сохранённые в браузере демо-обращения будут удалены.',
    confirmLabel: 'Очистить историю',
    success: 'История обращений очищена',
  },
  all: {
    title: 'Удалить все данные приложения?',
    text: 'Демо-файлы, устройства, история обращений и настройки будут сброшены к значениям по умолчанию.',
    confirmLabel: 'Удалить все данные',
    success: 'Все данные приложения сброшены',
  },
};

const STORAGE_ROWS = [
  { key: STORAGE_KEYS.fs, label: 'Демо-файловая система проводника', action: 'fs', button: 'Сбросить' },
  { key: STORAGE_KEYS.devices, label: 'Список устройств', action: 'devices', button: 'Сбросить' },
  { key: STORAGE_KEYS.feedback, label: 'История обращений', action: 'feedback', button: 'Очистить' },
  { key: STORAGE_KEYS.settings, label: 'Настройки интерфейса', action: null, button: '' },
];

function todayTime() {
  return new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
}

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
    const normalized = {
      serverUrl: form.serverUrl.trim().replace(/\/+$/, ''),
      autoRefresh: Boolean(form.autoRefresh),
      refreshInterval: Number(form.refreshInterval),
      theme: form.theme,
      showHidden: Boolean(form.showHidden),
    };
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
    toast('Настройки сброшены к значениям по умолчанию', 'info');
  };

  const handleConfirm = () => {
    if (!confirmAction) return;
    const content = CONFIRM_CONTENT[confirmAction];
    if (confirmAction === 'fs') removeStorage(STORAGE_KEYS.fs);
    if (confirmAction === 'devices') removeStorage(STORAGE_KEYS.devices);
    if (confirmAction === 'feedback') removeStorage(STORAGE_KEYS.feedback);
    if (confirmAction === 'all') {
      removeStorage(STORAGE_KEYS.fs);
      removeStorage(STORAGE_KEYS.devices);
      removeStorage(STORAGE_KEYS.feedback);
      resetSettings();
    }
    setUsage(storageUsage());
    setStorageVersion((value) => value + 1);
    setConfirmAction(null);
    toast(content.success, 'success');
  };

  const confirmContent = confirmAction ? CONFIRM_CONTENT[confirmAction] : null;

  return (
    <div className="page settings-page">
      <div className="container">
        <header className="page-head">
          <div className="page-head__main">
            <span className="eyebrow">Конфигурация</span>
            <h1>Настройки</h1>
            <p className="page-head__lead">
              Параметры локального подключения, отображения скрытых файлов и темы оформления. Всё хранится в
              вашем браузере и применяется сразу после сохранения.
            </p>
          </div>
          <div className="page-head__aside">
            <span className="badge badge--neutral">
              <Icon name="database" size={14} />
              localStorage
            </span>
          </div>
        </header>

        <div className="settings-layout">
          <section className="card form-card" aria-labelledby="settings-title">
            <div className="form-card__head">
              <span className="form-card__icon">
                <Icon name="settings" size={20} />
              </span>
              <div>
                <h2 id="settings-title">Параметры приложения</h2>
                <p>Проверьте адрес сервера и интервал обновления, выберите тему и поведение проводника.</p>
              </div>
            </div>

            <form id="settings-form" className="form" onSubmit={handleSubmit} noValidate>
              <Field
                label="Адрес локального сервера"
                htmlFor="set-server-url"
                error={errors.serverUrl}
                hint="Используется локальным сервером ADB: по умолчанию http://127.0.0.1:8787"
                required
              >
                <input
                  id="set-server-url"
                  name="serverUrl"
                  type="url"
                  className="input"
                  placeholder="http://127.0.0.1:8787"
                  value={form.serverUrl}
                  onChange={(event) => updateField('serverUrl', event.target.value)}
                  aria-invalid={Boolean(errors.serverUrl)}
                  aria-describedby={errors.serverUrl ? 'set-server-url-error' : 'set-server-url-hint'}
                  required
                  pattern="https?://.+"
                  spellCheck={false}
                />
              </Field>

              <div className="form-grid">
                <Field
                  label="Интервал автообновления, сек"
                  htmlFor="set-refresh-interval"
                  error={errors.refreshInterval}
                  hint="От 1 до 60 секунд"
                  required
                >
                  <input
                    id="set-refresh-interval"
                    name="refreshInterval"
                    type="number"
                    className="input"
                    min={1}
                    max={60}
                    step={1}
                    value={form.refreshInterval}
                    onChange={(event) => updateField('refreshInterval', event.target.value)}
                    aria-invalid={Boolean(errors.refreshInterval)}
                    aria-describedby={errors.refreshInterval ? 'set-refresh-interval-error' : 'set-refresh-interval-hint'}
                    required
                    inputMode="numeric"
                  />
                </Field>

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
              </div>

              <div className="switch-list">
                <label className="switch-row">
                  <span className="switch-row__text">
                    <strong>Автообновление списка</strong>
                    <small>Периодически запрашивать свежий список файлов у сервера</small>
                  </span>
                  <input
                    type="checkbox"
                    checked={Boolean(form.autoRefresh)}
                    onChange={(event) => updateField('autoRefresh', event.target.checked)}
                  />
                  <span className="switch" aria-hidden="true" />
                </label>

                <label className="switch-row">
                  <span className="switch-row__text">
                    <strong>Показывать скрытые файлы</strong>
                    <small>Отображать элементы, имя которых начинается с точки (например, .env)</small>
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
                  Сохранить настройки
                </button>
                <button type="button" className="btn btn--ghost" onClick={handleResetSettings}>
                  <Icon name="reset" size={16} />
                  Сбросить настройки
                </button>
                {savedAt && (
                  <span className="form-saved" role="status">
                    <Icon name="check" size={15} />
                    Сохранено в {todayTime()}
                  </span>
                )}
              </div>
            </form>
          </section>

          <aside className="settings-aside">
            <section className="card storage-card" aria-labelledby="storage-title">
              <div className="form-card__head">
                <span className="form-card__icon form-card__icon--violet">
                  <Icon name="database" size={20} />
                </span>
                <div>
                  <h2 id="storage-title">Данные в браузере</h2>
                  <p>
                    Занято: <strong key={storageVersion}>{formatSize(usage)}</strong> · ключи localStorage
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

              <button type="button" className={cx('btn', 'btn--danger-ghost', 'btn--block')} onClick={() => setConfirmAction('all')}>
                <Icon name="trash" size={16} />
                Удалить все данные приложения
              </button>
            </section>

            <section className="card about-card" aria-labelledby="about-app-title">
              <h2 id="about-app-title">О приложении</h2>
              <p>
                <strong>ADB Explorer 2.0.0</strong> — клиентская часть учебного веб-продукта для работы с
                файлами Android через ADB.
              </p>
              <ul className="tech-list">
                <li>React 19</li>
                <li>Vite 8</li>
                <li>React Router 7</li>
                <li>CSS-переменные</li>
                <li>localStorage</li>
              </ul>
              <p className="about-card__note">
                Демо-режим не требует сервера и телефона. Локальный режим запускается командой{' '}
                <code>node server.js</code> из корня проекта.
              </p>
            </section>
          </aside>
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
