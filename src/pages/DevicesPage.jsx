import { useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import Field from '../components/Field.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import { useLocalStorage } from '../hooks/useLocalStorage.js';
import { useToast } from '../context/ToastContext.jsx';
import { STORAGE_KEYS } from '../lib/storage.js';
import { ANDROID_VERSIONS, createInitialDevices } from '../data/demo.js';
import { validateDevice } from '../lib/validators.js';
import { uid, cx } from '../lib/format.js';

const CONNECTION_LABELS = {
  usb: 'USB',
  wifi: 'Wi-Fi',
};

const EMPTY_FORM = {
  model: '',
  serial: '',
  android: '',
  storage: '',
  connection: 'usb',
  usbDebugging: false,
};

export default function DevicesPage() {
  const { toast } = useToast();
  const [rawDevices, setDevices] = useLocalStorage(STORAGE_KEYS.devices, createInitialDevices, Array.isArray);
  const devices = Array.isArray(rawDevices) ? rawDevices.filter((item) => item && typeof item === 'object') : [];

  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [attempted, setAttempted] = useState(false);
  const [sending, setSending] = useState(false);
  const [lastSubmitted, setLastSubmitted] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const updateField = (name, value) => {
    const next = { ...form, [name]: value };
    setForm(next);
    if (attempted) setErrors(validateDevice(next, devices));
  };

  const focusFirstInvalid = () => {
    window.requestAnimationFrame(() => {
      document.querySelector('#device-form [aria-invalid="true"]')?.focus();
    });
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setAttempted(true);
    const nextErrors = validateDevice(form, devices);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      focusFirstInvalid();
      return;
    }

    setSending(true);
    window.setTimeout(() => {
      const device = {
        id: uid('dev'),
        model: form.model.trim(),
        serial: form.serial.trim().toUpperCase(),
        android: form.android,
        storage: Number(form.storage),
        connection: form.connection,
        usbDebugging: form.usbDebugging,
        createdAt: Date.now(),
        demo: false,
      };
      setDevices((prev) => [...(Array.isArray(prev) ? prev : []), device]);
      setLastSubmitted(device);
      setSending(false);
      setForm(EMPTY_FORM);
      setErrors({});
      setAttempted(false);
      toast(`Устройство ${device.model} добавлено`, 'success');
    }, 650);
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    setDevices((prev) => (Array.isArray(prev) ? prev.filter((item) => item.id !== deleteTarget.id) : []));
    if (lastSubmitted?.id === deleteTarget.id) setLastSubmitted(null);
    toast(`Устройство ${deleteTarget.model} удалено`, 'info');
    setDeleteTarget(null);
  };

  const restoreDemoDevices = () => {
    setDevices(createInitialDevices());
    setLastSubmitted(null);
    toast('Демо-устройства восстановлены', 'success');
  };

  const demoCount = devices.filter((item) => item.demo).length;
  const customCount = devices.length - demoCount;

  return (
    <div className="page devices-page">
      <div className="container">
        <div className="view-head">
          <h1>Устройства</h1>
          <div className="view-head__aside">
            <Link to="/" className="btn btn--sm btn--secondary">
              <Icon name="layers" size={15} />
              Проводник
            </Link>
          </div>
        </div>

        <div className="devices-layout">
          <section aria-label="Список устройств">
            <div className="list-head">
              <span className="list-head__count">
                {devices.length
                  ? `${devices.length} в списке · ${demoCount} demo · ${customCount} добавлено`
                  : 'список пуст'}
              </span>
              {devices.length > 0 && (
                <button type="button" className="btn btn--xs btn--ghost" onClick={restoreDemoDevices}>
                  <Icon name="reset" size={13} />
                  Вернуть demo
                </button>
              )}
            </div>

            {devices.length === 0 ? (
              <div className="empty-state card">
                <span className="empty-state__icon">
                  <Icon name="smartphone" size={22} />
                </span>
                <h3>Устройств нет</h3>
                <p>Добавьте устройство или верните демо-набор.</p>
                <button type="button" className="btn btn--primary btn--sm" onClick={restoreDemoDevices}>
                  <Icon name="reset" size={14} />
                  Вернуть демо-устройства
                </button>
              </div>
            ) : (
              <div className="device-cards">
                {devices.map((device) => (
                  <article className="device-card card" key={device.id}>
                    <div className="device-card__row">
                      <span className="device-card__icon">
                        <Icon name="smartphone" size={17} />
                      </span>
                      <div className="device-card__main">
                        <div className="device-card__title-line">
                          <strong>{device.model}</strong>
                          <span className={cx('badge', device.demo ? 'badge--accent' : 'badge--neutral')}>
                            {device.demo ? 'demo' : 'manual'}
                          </span>
                        </div>
                        <span className="device-card__serial">{device.serial}</span>
                      </div>
                      <div className="device-card__actions">
                        <Link
                          to="/"
                          className="icon-btn"
                          title="Открыть в проводнике"
                          aria-label={`Открыть устройство ${device.model} в проводнике`}
                        >
                          <Icon name="folderOpen" size={15} />
                        </Link>
                        <button
                          type="button"
                          className="icon-btn icon-btn--danger"
                          onClick={() => setDeleteTarget(device)}
                          aria-label={`Удалить устройство ${device.model}`}
                          title="Удалить"
                        >
                          <Icon name="trash" size={15} />
                        </button>
                      </div>
                    </div>
                    <div className="device-card__meta">
                      <span>
                        <Icon name="smartphone" size={13} />
                        Android {device.android}
                      </span>
                      <span>
                        <Icon name="database" size={13} />
                        {device.storage} ГБ
                      </span>
                      <span>
                        <Icon name={device.connection === 'wifi' ? 'wifi' : 'usb'} size={13} />
                        {CONNECTION_LABELS[device.connection] || '—'}
                      </span>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          <aside className="devices-form-wrap">
            <section className="card form-card" aria-labelledby="add-device-title">
              <div className="form-card__head">
                <span className="form-card__icon">
                  <Icon name="plus" size={17} />
                </span>
                <h2 id="add-device-title">Добавить устройство</h2>
              </div>

              <form id="device-form" className="form" onSubmit={handleSubmit} noValidate>
                <Field label="Модель" htmlFor="dev-model" error={errors.model} required>
                  <input
                    id="dev-model"
                    name="model"
                    type="text"
                    className="input"
                    placeholder="Pixel 8 Pro"
                    value={form.model}
                    onChange={(event) => updateField('model', event.target.value)}
                    aria-invalid={Boolean(errors.model)}
                    aria-describedby={errors.model ? 'dev-model-error' : undefined}
                    required
                    minLength={2}
                    maxLength={40}
                    autoComplete="off"
                  />
                </Field>

                <Field label="Серийный номер" htmlFor="dev-serial" error={errors.serial} required>
                  <input
                    id="dev-serial"
                    name="serial"
                    type="text"
                    className="input"
                    placeholder="38211FDH3004AB"
                    value={form.serial}
                    onChange={(event) => updateField('serial', event.target.value)}
                    aria-invalid={Boolean(errors.serial)}
                    aria-describedby={errors.serial ? 'dev-serial-error' : undefined}
                    required
                    pattern="[A-Za-z0-9._\-]{4,32}"
                    maxLength={32}
                    autoComplete="off"
                    spellCheck={false}
                  />
                </Field>

                <div className="form-grid">
                  <Field label="Android" htmlFor="dev-android" error={errors.android} required>
                    <select
                      id="dev-android"
                      name="android"
                      className="select"
                      value={form.android}
                      onChange={(event) => updateField('android', event.target.value)}
                      aria-invalid={Boolean(errors.android)}
                      aria-describedby={errors.android ? 'dev-android-error' : undefined}
                      required
                    >
                      <option value="">—</option>
                      {ANDROID_VERSIONS.map((version) => (
                        <option key={version} value={version}>
                          {version}
                        </option>
                      ))}
                    </select>
                  </Field>

                  <Field label="Память, ГБ" htmlFor="dev-storage" error={errors.storage} required>
                    <input
                      id="dev-storage"
                      name="storage"
                      type="number"
                      className="input"
                      placeholder="128"
                      value={form.storage}
                      onChange={(event) => updateField('storage', event.target.value)}
                      aria-invalid={Boolean(errors.storage)}
                      aria-describedby={errors.storage ? 'dev-storage-error' : undefined}
                      required
                      min={8}
                      max={2048}
                      step={1}
                      inputMode="numeric"
                    />
                  </Field>
                </div>

                <fieldset className={cx('fieldset', errors.connection && 'fieldset--error')}>
                  <legend className="field__label">
                    Подключение <span className="field__req" aria-hidden="true">*</span>
                  </legend>
                  <div className="radio-row">
                    {[
                      { value: 'usb', label: 'USB', icon: 'usb' },
                      { value: 'wifi', label: 'Wi-Fi', icon: 'wifi' },
                    ].map((option) => (
                      <label
                        key={option.value}
                        className={cx('radio-card', form.connection === option.value && 'is-checked')}
                      >
                        <input
                          type="radio"
                          name="connection"
                          value={option.value}
                          checked={form.connection === option.value}
                          onChange={() => updateField('connection', option.value)}
                          aria-invalid={Boolean(errors.connection)}
                        />
                        <Icon name={option.icon} size={15} />
                        <span>{option.label}</span>
                      </label>
                    ))}
                  </div>
                  {errors.connection && (
                    <p className="field__error" id="connection-error" role="alert">
                      <Icon name="alert" size={13} />
                      <span>{errors.connection}</span>
                    </p>
                  )}
                </fieldset>

                <label className={cx('checkbox-card', form.usbDebugging && 'is-checked', errors.usbDebugging && 'has-error')}>
                  <input
                    type="checkbox"
                    id="dev-usb-debug"
                    checked={form.usbDebugging}
                    onChange={(event) => updateField('usbDebugging', event.target.checked)}
                    aria-invalid={Boolean(errors.usbDebugging)}
                    aria-describedby={errors.usbDebugging ? 'usb-debug-error' : undefined}
                  />
                  <span className="checkbox-card__box" aria-hidden="true">
                    <Icon name="check" size={11} />
                  </span>
                  <span className="checkbox-card__text">
                    <strong>Отладка по USB включена</strong>
                  </span>
                </label>
                {errors.usbDebugging && (
                  <p className="field__error" id="usb-debug-error" role="alert">
                    <Icon name="alert" size={13} />
                    <span>{errors.usbDebugging}</span>
                  </p>
                )}

                <button type="submit" className="btn btn--primary btn--block" disabled={sending}>
                  {sending ? (
                    <>
                      <span className="spinner" aria-hidden="true" />
                      Сохранение…
                    </>
                  ) : (
                    <>
                      <Icon name="plus" size={15} />
                      Добавить
                    </>
                  )}
                </button>
              </form>

              {lastSubmitted && (
                <div className="form-result" role="status">
                  <div className="form-result__head">
                    <span className="form-result__icon">
                      <Icon name="check" size={13} />
                    </span>
                    <div>
                      <h3>Отправлено (имитация)</h3>
                      <p>Данные сохранены в localStorage.</p>
                    </div>
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => setLastSubmitted(null)}
                      aria-label="Скрыть результат"
                    >
                      <Icon name="close" size={13} />
                    </button>
                  </div>
                  <dl className="result-grid">
                    <div>
                      <dt>Модель</dt>
                      <dd>{lastSubmitted.model}</dd>
                    </div>
                    <div>
                      <dt>Серийный номер</dt>
                      <dd>{lastSubmitted.serial}</dd>
                    </div>
                    <div>
                      <dt>Android</dt>
                      <dd>{lastSubmitted.android}</dd>
                    </div>
                    <div>
                      <dt>Память</dt>
                      <dd>{lastSubmitted.storage} ГБ</dd>
                    </div>
                    <div>
                      <dt>Подключение</dt>
                      <dd>{CONNECTION_LABELS[lastSubmitted.connection]}</dd>
                    </div>
                    <div>
                      <dt>Отладка USB</dt>
                      <dd>{lastSubmitted.usbDebugging ? 'да' : 'нет'}</dd>
                    </div>
                  </dl>
                </div>
              )}
            </section>
          </aside>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Удалить устройство?"
        text={deleteTarget ? `${deleteTarget.model} · ${deleteTarget.serial}` : ''}
        confirmLabel="Удалить"
        danger
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
