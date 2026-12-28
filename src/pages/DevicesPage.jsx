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
import { formatDate, formatDateShort, uid, cx } from '../lib/format.js';

const CONNECTION_LABELS = {
  usb: 'USB-кабель',
  wifi: 'Wi-Fi (ADB)',
};

const EMPTY_FORM = {
  model: '',
  serial: '',
  android: '',
  storage: '',
  connection: 'usb',
  usbDebugging: false,
  lastCheck: '',
};

function todayIso() {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  return new Date(now.getTime() - offset * 60 * 1000).toISOString().slice(0, 10);
}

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
      const invalid = document.querySelector('#device-form [aria-invalid="true"]');
      invalid?.focus();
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
        lastCheck: form.lastCheck,
        createdAt: Date.now(),
        demo: false,
      };
      setDevices((prev) => [...(Array.isArray(prev) ? prev : []), device]);
      setLastSubmitted(device);
      setSending(false);
      setForm(EMPTY_FORM);
      setErrors({});
      setAttempted(false);
      toast(`Устройство «${device.model}» добавлено`, 'success');
    }, 650);
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    setDevices((prev) => (Array.isArray(prev) ? prev.filter((item) => item.id !== deleteTarget.id) : []));
    if (lastSubmitted?.id === deleteTarget.id) setLastSubmitted(null);
    toast(`Устройство «${deleteTarget.model}» удалено`, 'info');
    setDeleteTarget(null);
  };

  const restoreDemoDevices = () => {
    setDevices(createInitialDevices());
    toast('Демо-устройства восстановлены', 'success');
  };

  const demoCount = devices.filter((item) => item.demo).length;
  const customCount = devices.length - demoCount;
  const today = todayIso();

  return (
    <div className="page devices-page">
      <div className="container">
        <header className="page-head">
          <div className="page-head__main">
            <span className="eyebrow">Оборудование</span>
            <h1>Устройства</h1>
            <p className="page-head__lead">
              Список Android-устройств, с которыми работает проводник. В демо-режиме устройства можно добавлять
              вручную — они сохраняются в браузере и сразу появляются в проводнике.
            </p>
          </div>
          <div className="page-head__aside">
            <Link to="/explorer" className="btn btn--secondary">
              <Icon name="layers" size={17} />
              Открыть проводник
            </Link>
          </div>
        </header>

        <div className="devices-layout">
          <section className="devices-list" aria-labelledby="devices-list-title">
            <div className="section-inline-head">
              <div>
                <h2 id="devices-list-title">Мои устройства</h2>
                <p className="section-inline-head__sub">
                  {devices.length
                    ? `Всего: ${devices.length} · демо: ${demoCount} · добавлено вручную: ${customCount}`
                    : 'Список пуст'}
                </p>
              </div>
              {devices.length > 0 && (
                <button type="button" className="btn btn--sm btn--ghost" onClick={restoreDemoDevices}>
                  <Icon name="reset" size={14} />
                  Вернуть демо-набор
                </button>
              )}
            </div>

            {devices.length === 0 ? (
              <div className="empty-state card">
                <span className="empty-state__icon">
                  <Icon name="smartphone" size={30} />
                </span>
                <h3>Устройств пока нет</h3>
                <p>Добавьте устройство через форму справа или верните демо-набор из двух телефонов.</p>
                <button type="button" className="btn btn--primary" onClick={restoreDemoDevices}>
                  <Icon name="reset" size={16} />
                  Вернуть демо-устройства
                </button>
              </div>
            ) : (
              <div className="device-cards">
                {devices.map((device) => (
                  <article className="device-card card" key={device.id}>
                    <div className="device-card__top">
                      <span className="device-card__icon">
                        <Icon name="smartphone" size={24} />
                      </span>
                      <div className="device-card__titles">
                        <h3>{device.model}</h3>
                        <p className="device-card__serial">S/N {device.serial}</p>
                      </div>
                      <span className={cx('badge', device.demo ? 'badge--accent' : 'badge--neutral')}>
                        {device.demo ? 'Демо' : 'Добавлено'}
                      </span>
                    </div>

                    <dl className="device-meta">
                      <div>
                        <dt>Android</dt>
                        <dd>{device.android || '—'}</dd>
                      </div>
                      <div>
                        <dt>Память</dt>
                        <dd>{device.storage ? `${device.storage} ГБ` : '—'}</dd>
                      </div>
                      <div>
                        <dt>Подключение</dt>
                        <dd>
                          <Icon name={device.connection === 'wifi' ? 'wifi' : 'usb'} size={14} />
                          {CONNECTION_LABELS[device.connection] || '—'}
                        </dd>
                      </div>
                      <div>
                        <dt>Проверка</dt>
                        <dd>
                          <Icon name="clock" size={14} />
                          {formatDateShort(device.lastCheck)}
                        </dd>
                      </div>
                    </dl>

                    <div className="device-card__foot">
                      <span className="device-status is-online">
                        <span className="status-dot" />
                        Доступно в демо-проводнике
                      </span>
                      <div className="device-card__actions">
                        <Link to="/explorer" className="btn btn--sm btn--secondary">
                          <Icon name="folderOpen" size={15} />
                          Открыть
                        </Link>
                        <button
                          type="button"
                          className="icon-btn icon-btn--danger"
                          onClick={() => setDeleteTarget(device)}
                          aria-label={`Удалить устройство «${device.model}»`}
                          title="Удалить устройство"
                        >
                          <Icon name="trash" size={16} />
                        </button>
                      </div>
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
                  <Icon name="plus" size={20} />
                </span>
                <div>
                  <h2 id="add-device-title">Добавить устройство</h2>
                  <p>Заполните карточку устройства. Отправка имитируется, данные сохраняются в localStorage.</p>
                </div>
              </div>

              <form id="device-form" className="form" onSubmit={handleSubmit} noValidate>
                <Field label="Модель устройства" htmlFor="dev-model" error={errors.model} required>
                  <input
                    id="dev-model"
                    name="model"
                    type="text"
                    className="input"
                    placeholder="Например, Samsung Galaxy A55"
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

                <div className="form-grid">
                  <Field
                    label="Серийный номер"
                    htmlFor="dev-serial"
                    error={errors.serial}
                    hint="Латинские буквы, цифры, «.», «-», «_» — от 4 до 32 символов"
                    required
                  >
                    <input
                      id="dev-serial"
                      name="serial"
                      type="text"
                      className="input"
                      placeholder="R58M12ABCDE"
                      value={form.serial}
                      onChange={(event) => updateField('serial', event.target.value)}
                      aria-invalid={Boolean(errors.serial)}
                      aria-describedby={errors.serial ? 'dev-serial-error' : 'dev-serial-hint'}
                      required
                      pattern="[A-Za-z0-9._\-]{4,32}"
                      maxLength={32}
                      autoComplete="off"
                      spellCheck={false}
                    />
                  </Field>

                  <Field label="Версия Android" htmlFor="dev-android" error={errors.android} required>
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
                      <option value="">Выберите версию</option>
                      {ANDROID_VERSIONS.map((version) => (
                        <option key={version} value={version}>
                          Android {version}
                        </option>
                      ))}
                    </select>
                  </Field>
                </div>

                <div className="form-grid">
                  <Field
                    label="Объём памяти, ГБ"
                    htmlFor="dev-storage"
                    error={errors.storage}
                    hint="8–2048 ГБ, целое число"
                    required
                  >
                    <input
                      id="dev-storage"
                      name="storage"
                      type="number"
                      className="input"
                      placeholder="128"
                      value={form.storage}
                      onChange={(event) => updateField('storage', event.target.value)}
                      aria-invalid={Boolean(errors.storage)}
                      aria-describedby={errors.storage ? 'dev-storage-error' : 'dev-storage-hint'}
                      required
                      min={8}
                      max={2048}
                      step={1}
                      inputMode="numeric"
                    />
                  </Field>

                  <Field label="Дата последней проверки" htmlFor="dev-last-check" error={errors.lastCheck} required>
                    <input
                      id="dev-last-check"
                      name="lastCheck"
                      type="date"
                      className="input"
                      value={form.lastCheck}
                      max={today}
                      onChange={(event) => updateField('lastCheck', event.target.value)}
                      aria-invalid={Boolean(errors.lastCheck)}
                      aria-describedby={errors.lastCheck ? 'dev-last-check-error' : undefined}
                      required
                    />
                  </Field>
                </div>

                <fieldset className={cx('fieldset', errors.connection && 'fieldset--error')}>
                  <legend className="field__label">
                    Тип подключения <span className="field__req" aria-hidden="true">*</span>
                  </legend>
                  <div className="radio-row">
                    {[
                      { value: 'usb', label: 'USB-кабель', icon: 'usb' },
                      { value: 'wifi', label: 'Wi-Fi (ADB)', icon: 'wifi' },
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
                        <Icon name={option.icon} size={18} />
                        <span>{option.label}</span>
                      </label>
                    ))}
                  </div>
                  {errors.connection && (
                    <p className="field__error" id="connection-error" role="alert">
                      <Icon name="alert" size={14} />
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
                    <Icon name="check" size={13} />
                  </span>
                  <span className="checkbox-card__text">
                    <strong>Отладка по USB включена</strong>
                    <small>Настройки → Для разработчиков → Отладка по USB</small>
                  </span>
                </label>
                {errors.usbDebugging && (
                  <p className="field__error" id="usb-debug-error" role="alert">
                    <Icon name="alert" size={14} />
                    <span>{errors.usbDebugging}</span>
                  </p>
                )}

                <button type="submit" className="btn btn--primary btn--block" disabled={sending}>
                  {sending ? (
                    <>
                      <span className="spinner" aria-hidden="true" />
                      Сохраняем…
                    </>
                  ) : (
                    <>
                      <Icon name="plus" size={17} />
                      Добавить устройство
                    </>
                  )}
                </button>
              </form>

              {lastSubmitted && (
                <div className="form-result" role="status">
                  <div className="form-result__head">
                    <span className="form-result__icon">
                      <Icon name="check" size={16} />
                    </span>
                    <div>
                      <h3>Данные отправлены (имитация)</h3>
                      <p>Устройство сохранено в localStorage и доступно в проводнике.</p>
                    </div>
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => setLastSubmitted(null)}
                      aria-label="Скрыть результат"
                    >
                      <Icon name="close" size={15} />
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
                      <dt>Отладка по USB</dt>
                      <dd>{lastSubmitted.usbDebugging ? 'Включена' : 'Выключена'}</dd>
                    </div>
                    <div>
                      <dt>Дата проверки</dt>
                      <dd>{formatDateShort(lastSubmitted.lastCheck)}</dd>
                    </div>
                    <div>
                      <dt>Создано</dt>
                      <dd>{formatDate(lastSubmitted.createdAt)}</dd>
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
        text={
          deleteTarget
            ? `Устройство «${deleteTarget.model}» (${deleteTarget.serial}) будет удалено из списка. Демо-файлы в проводнике останутся в localStorage.`
            : ''
        }
        confirmLabel="Удалить"
        danger
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
