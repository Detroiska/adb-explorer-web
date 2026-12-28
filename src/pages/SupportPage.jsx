import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import Field from '../components/Field.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import { useLocalStorage } from '../hooks/useLocalStorage.js';
import { useToast } from '../context/ToastContext.jsx';
import { STORAGE_KEYS } from '../lib/storage.js';
import { validateFeedback } from '../lib/validators.js';
import { formatDate, formatSize, cx } from '../lib/format.js';
import { GITHUB_URL } from '../lib/constants.js';

const TOPICS = [
  { value: 'bug', label: 'Ошибка или сбой' },
  { value: 'install', label: 'Вопрос по установке' },
  { value: 'idea', label: 'Предложение по улучшению' },
  { value: 'docs', label: 'Неточность в документации' },
  { value: 'other', label: 'Другое' },
];

const PRIORITIES = [
  { value: 'low', label: 'Низкий' },
  { value: 'normal', label: 'Обычный' },
  { value: 'high', label: 'Высокий' },
];

const TOPIC_LABELS = Object.fromEntries(TOPICS.map((item) => [item.value, item.label]));
const PRIORITY_LABELS = Object.fromEntries(PRIORITIES.map((item) => [item.value, item.label]));

const EMPTY_FEEDBACK = {
  name: '',
  email: '',
  topic: '',
  priority: 'normal',
  rating: '8',
  message: '',
  file: null,
  consent: false,
};

export default function SupportPage() {
  const { toast } = useToast();
  const [rawHistory, setHistory] = useLocalStorage(STORAGE_KEYS.feedback, [], Array.isArray);
  const historyList = Array.isArray(rawHistory) ? rawHistory : [];

  const [form, setForm] = useState(EMPTY_FEEDBACK);
  const [errors, setErrors] = useState({});
  const [attempted, setAttempted] = useState(false);
  const [sending, setSending] = useState(false);
  const [lastTicket, setLastTicket] = useState(null);
  const [clearConfirm, setClearConfirm] = useState(false);
  const fileInputRef = useRef(null);
  const nameInputRef = useRef(null);

  const updateField = (name, value) => {
    const next = { ...form, [name]: value };
    setForm(next);
    if (attempted) setErrors(validateFeedback(next));
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0] || null;
    updateField('file', file);
  };

  const removeFile = () => {
    updateField('file', null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setAttempted(true);
    const nextErrors = validateFeedback(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      window.requestAnimationFrame(() => {
        document.querySelector('#feedback-form [aria-invalid="true"]')?.focus();
      });
      return;
    }

    setSending(true);
    window.setTimeout(() => {
      const ticket = {
        id: `FB-${Date.now().toString(36).toUpperCase()}`,
        createdAt: Date.now(),
        name: form.name.trim(),
        email: form.email.trim(),
        topic: form.topic,
        priority: form.priority,
        rating: Number(form.rating),
        message: form.message.trim(),
        fileName: form.file ? form.file.name : '',
        fileSize: form.file ? form.file.size : 0,
        consent: form.consent,
      };
      setHistory((prev) => [ticket, ...(Array.isArray(prev) ? prev : [])].slice(0, 5));
      setLastTicket(ticket);
      setForm(EMPTY_FEEDBACK);
      setErrors({});
      setAttempted(false);
      setSending(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
      toast(`Обращение ${ticket.id} сформировано (имитация отправки)`, 'success');
    }, 800);
  };

  const startNew = () => {
    setLastTicket(null);
    window.requestAnimationFrame(() => nameInputRef.current?.focus());
  };

  const clearHistory = () => {
    setHistory([]);
    setClearConfirm(false);
    toast('История обращений очищена', 'info');
  };

  const messageLength = form.message.length;

  return (
    <div className="page support-page">
      <div className="container">
        <header className="page-head">
          <div className="page-head__main">
            <span className="eyebrow">Обратная связь</span>
            <h1>Поддержка</h1>
            <p className="page-head__lead">
              Расскажите о проблеме, задайте вопрос или предложите улучшение. Форма демонстрационная: она
              проверяет данные и показывает результат отправки без обращения к серверу.
            </p>
          </div>
          <div className="page-head__aside">
            <span className="badge badge--neutral">
              <Icon name="info" size={14} />
              Демо-форма
            </span>
          </div>
        </header>

        <div className="support-layout">
          <div className="support-main">
            <section className="card form-card" aria-labelledby="feedback-title">
              <div className="form-card__head">
                <span className="form-card__icon">
                  <Icon name="message" size={20} />
                </span>
                <div>
                  <h2 id="feedback-title">Обращение в поддержку</h2>
                  <p>Поля со звёздочкой обязательны. Валидация выполняется средствами HTML5 и JavaScript.</p>
                </div>
              </div>

              <form id="feedback-form" className="form" onSubmit={handleSubmit} noValidate>
                <div className="form-grid">
                  <Field label="Имя" htmlFor="fb-name" error={errors.name} required>
                    <input
                      ref={nameInputRef}
                      id="fb-name"
                      name="name"
                      type="text"
                      className="input"
                      placeholder="Как к вам обращаться"
                      value={form.name}
                      onChange={(event) => updateField('name', event.target.value)}
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? 'fb-name-error' : undefined}
                      required
                      minLength={2}
                      maxLength={50}
                      autoComplete="name"
                    />
                  </Field>

                  <Field label="Email" htmlFor="fb-email" error={errors.email} required>
                    <input
                      id="fb-email"
                      name="email"
                      type="email"
                      className="input"
                      placeholder="name@example.com"
                      value={form.email}
                      onChange={(event) => updateField('email', event.target.value)}
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? 'fb-email-error' : undefined}
                      required
                      autoComplete="email"
                      spellCheck={false}
                    />
                  </Field>
                </div>

                <div className="form-grid">
                  <Field label="Тема обращения" htmlFor="fb-topic" error={errors.topic} required>
                    <select
                      id="fb-topic"
                      name="topic"
                      className="select"
                      value={form.topic}
                      onChange={(event) => updateField('topic', event.target.value)}
                      aria-invalid={Boolean(errors.topic)}
                      aria-describedby={errors.topic ? 'fb-topic-error' : undefined}
                      required
                    >
                      <option value="">Выберите тему</option>
                      {TOPICS.map((item) => (
                        <option key={item.value} value={item.value}>
                          {item.label}
                        </option>
                      ))}
                    </select>
                  </Field>

                  <fieldset className="fieldset">
                    <legend className="field__label">Приоритет</legend>
                    <div className="radio-pills">
                      {PRIORITIES.map((item) => (
                        <label
                          key={item.value}
                          className={cx('radio-pill', form.priority === item.value && 'is-checked')}
                        >
                          <input
                            type="radio"
                            name="priority"
                            value={item.value}
                            checked={form.priority === item.value}
                            onChange={() => updateField('priority', item.value)}
                          />
                          <span>{item.label}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                </div>

                <Field
                  label={`Оценка удобства интерфейса: ${form.rating} из 10`}
                  htmlFor="fb-rating"
                  hint="1 — совсем неудобно, 10 — отлично"
                >
                  <input
                    id="fb-rating"
                    name="rating"
                    type="range"
                    className="range"
                    min={1}
                    max={10}
                    step={1}
                    value={form.rating}
                    onChange={(event) => updateField('rating', event.target.value)}
                  />
                  <div className="range-scale" aria-hidden="true">
                    <span>1</span>
                    <span>5</span>
                    <span>10</span>
                  </div>
                </Field>

                <Field
                  label="Сообщение"
                  htmlFor="fb-message"
                  error={errors.message}
                  hint={`${messageLength} / 1000 символов · минимум 10`}
                  required
                >
                  <textarea
                    id="fb-message"
                    name="message"
                    className="textarea"
                    rows={5}
                    placeholder="Опишите ситуацию: что вы делали, что ожидали и что получили"
                    value={form.message}
                    onChange={(event) => updateField('message', event.target.value)}
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={errors.message ? 'fb-message-error' : 'fb-message-hint'}
                    required
                    minLength={10}
                    maxLength={1000}
                  />
                </Field>

                <Field
                  label="Скриншот или документ (необязательно)"
                  htmlFor="fb-file"
                  error={errors.file}
                  hint="PNG, JPG, WEBP или PDF, не больше 5 МБ"
                >
                  <input
                    ref={fileInputRef}
                    id="fb-file"
                    name="file"
                    type="file"
                    className="input input--file"
                    accept=".png,.jpg,.jpeg,.webp,.pdf,image/png,image/jpeg,image/webp,application/pdf"
                    onChange={handleFileChange}
                    aria-invalid={Boolean(errors.file)}
                    aria-describedby={errors.file ? 'fb-file-error' : 'fb-file-hint'}
                  />
                  {form.file && (
                    <div className="file-chip">
                      <Icon name="file" size={15} />
                      <span className="file-chip__name">{form.file.name}</span>
                      <span className="file-chip__size">{formatSize(form.file.size)}</span>
                      <button type="button" onClick={removeFile} aria-label="Убрать файл">
                        <Icon name="close" size={14} />
                      </button>
                    </div>
                  )}
                </Field>

                <label className={cx('checkbox-card', form.consent && 'is-checked', errors.consent && 'has-error')}>
                  <input
                    type="checkbox"
                    id="fb-consent"
                    checked={form.consent}
                    onChange={(event) => updateField('consent', event.target.checked)}
                    aria-invalid={Boolean(errors.consent)}
                    aria-describedby={errors.consent ? 'fb-consent-error' : undefined}
                  />
                  <span className="checkbox-card__box" aria-hidden="true">
                    <Icon name="check" size={13} />
                  </span>
                  <span className="checkbox-card__text">
                    <strong>Согласен на обработку данных</strong>
                    <small>В демо-режиме данные сохраняются только в localStorage браузера</small>
                  </span>
                </label>
                {errors.consent && (
                  <p className="field__error" id="fb-consent-error" role="alert">
                    <Icon name="alert" size={14} />
                    <span>{errors.consent}</span>
                  </p>
                )}

                <button type="submit" className="btn btn--primary btn--block" disabled={sending}>
                  {sending ? (
                    <>
                      <span className="spinner" aria-hidden="true" />
                      Отправляем…
                    </>
                  ) : (
                    <>
                      <Icon name="send" size={16} />
                      Отправить обращение
                    </>
                  )}
                </button>
              </form>

              {lastTicket && (
                <div className="form-result" role="status">
                  <div className="form-result__head">
                    <span className="form-result__icon">
                      <Icon name="check" size={16} />
                    </span>
                    <div>
                      <h3>Обращение {lastTicket.id} сформировано</h3>
                      <p>Имитация отправки на сервер: ниже — содержимое полей формы.</p>
                    </div>
                    <button type="button" className="icon-btn" onClick={startNew} aria-label="Скрыть результат">
                      <Icon name="close" size={15} />
                    </button>
                  </div>
                  <dl className="result-grid">
                    <div>
                      <dt>Номер</dt>
                      <dd>{lastTicket.id}</dd>
                    </div>
                    <div>
                      <dt>Дата</dt>
                      <dd>{formatDate(lastTicket.createdAt)}</dd>
                    </div>
                    <div>
                      <dt>Имя</dt>
                      <dd>{lastTicket.name}</dd>
                    </div>
                    <div>
                      <dt>Email</dt>
                      <dd>{lastTicket.email}</dd>
                    </div>
                    <div>
                      <dt>Тема</dt>
                      <dd>{TOPIC_LABELS[lastTicket.topic]}</dd>
                    </div>
                    <div>
                      <dt>Приоритет</dt>
                      <dd>{PRIORITY_LABELS[lastTicket.priority]}</dd>
                    </div>
                    <div>
                      <dt>Оценка</dt>
                      <dd>{lastTicket.rating} из 10</dd>
                    </div>
                    <div>
                      <dt>Вложение</dt>
                      <dd>
                        {lastTicket.fileName
                          ? `${lastTicket.fileName} (${formatSize(lastTicket.fileSize)})`
                          : 'не прикреплено'}
                      </dd>
                    </div>
                    <div className="result-grid__wide">
                      <dt>Сообщение</dt>
                      <dd>{lastTicket.message}</dd>
                    </div>
                  </dl>
                  <button type="button" className="btn btn--secondary btn--sm" onClick={startNew}>
                    <Icon name="plus" size={15} />
                    Написать ещё одно обращение
                  </button>
                </div>
              )}
            </section>
          </div>

          <aside className="support-aside">
            <div className="card info-card">
              <h2>Как получить помощь</h2>
              <ol className="steps-mini">
                <li>
                  <span>1</span>
                  <p>Проверьте <Link to="/docs">документацию</Link> — там описаны установка и подключение ADB.</p>
                </li>
                <li>
                  <span>2</span>
                  <p>Опишите шаги, которые привели к проблеме, и ожидаемый результат.</p>
                </li>
                <li>
                  <span>3</span>
                  <p>Приложите скриншот ошибки или фрагмент логов — так быстрее найти причину.</p>
                </li>
              </ol>
            </div>

            <div className="card link-card">
              <h2>Полезные ссылки</h2>
              <a href={`${GITHUB_URL}/issues`} target="_blank" rel="noopener noreferrer">
                <span>
                  <Icon name="github" size={17} />
                  GitHub Issues
                </span>
                <Icon name="external" size={14} />
              </a>
              <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
                <span>
                  <Icon name="code" size={17} />
                  Исходный код
                </span>
                <Icon name="external" size={14} />
              </a>
              <Link to="/docs">
                <span>
                  <Icon name="book" size={17} />
                  Документация
                </span>
                <Icon name="chevronRight" size={14} />
              </Link>
              <Link to="/explorer">
                <span>
                  <Icon name="layers" size={17} />
                  Демо-проводник
                </span>
                <Icon name="chevronRight" size={14} />
              </Link>
            </div>

            <div className="card note-card">
              <Icon name="shield" size={18} />
              <p>
                Это учебная форма. Данные не отправляются на сервер и не покидают браузер: последние пять
                обращений сохраняются в <code>localStorage</code>.
              </p>
            </div>
          </aside>
        </div>

        {historyList.length > 0 && (
          <section className="feedback-history" aria-labelledby="history-title">
            <div className="section-inline-head">
              <div>
                <h2 id="history-title">История обращений (демо)</h2>
                <p className="section-inline-head__sub">Хранятся последние 5 записей в localStorage</p>
              </div>
              <button type="button" className="btn btn--sm btn--ghost" onClick={() => setClearConfirm(true)}>
                <Icon name="trash" size={14} />
                Очистить историю
              </button>
            </div>
            <div className="ticket-list">
              {historyList.map((ticket) => (
                <article className="ticket card" key={ticket.id}>
                  <div className="ticket__head">
                    <span className="ticket__id">{ticket.id}</span>
                    <span className="ticket__date">{formatDate(ticket.createdAt)}</span>
                    <span className={cx('badge', ticket.priority === 'high' ? 'badge--warn' : 'badge--neutral')}>
                      {PRIORITY_LABELS[ticket.priority] || ticket.priority}
                    </span>
                  </div>
                  <h3 className="ticket__topic">{TOPIC_LABELS[ticket.topic] || ticket.topic}</h3>
                  <p className="ticket__message">{ticket.message}</p>
                  <div className="ticket__meta">
                    <span>
                      <Icon name="message" size={13} /> {ticket.name} · {ticket.email}
                    </span>
                    <span>
                      <Icon name="star" size={13} /> Оценка {ticket.rating}/10
                    </span>
                    {ticket.fileName && (
                      <span>
                        <Icon name="file" size={13} /> {ticket.fileName}
                      </span>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
      </div>

      <ConfirmDialog
        open={clearConfirm}
        title="Очистить историю обращений?"
        text="Все сохранённые в браузере демо-обращения будут удалены."
        confirmLabel="Очистить"
        danger
        onConfirm={clearHistory}
        onCancel={() => setClearConfirm(false)}
      />
    </div>
  );
}
