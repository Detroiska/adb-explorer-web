import { Link } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import { useSettings } from '../context/SettingsContext.jsx';
import { useLocalStorage } from '../hooks/useLocalStorage.js';
import { STORAGE_KEYS, storageUsage } from '../lib/storage.js';
import { createInitialDevices, createInitialFs, KIND_ICONS, KIND_LABELS } from '../data/demo.js';
import { isValidFs, sortEntries } from '../lib/fs.js';
import { formatSize, formatDate, formatDateShort, plural } from '../lib/format.js';

const QUICK_ACTIONS = [
  {
    to: '/explorer',
    icon: 'layers',
    title: 'Проводник',
    text: 'Копирование файлов, папки, предпросмотр и передачи',
  },
  {
    to: '/devices',
    icon: 'smartphone',
    title: 'Устройства',
    text: 'Список устройств и форма добавления',
  },
  {
    to: '/docs',
    icon: 'book',
    title: 'Документация',
    text: 'Запуск, подключение ADB и описание API',
  },
  {
    to: '/support',
    icon: 'message',
    title: 'Поддержка',
    text: 'Обращение с вложением и история обращений',
  },
  {
    to: '/settings',
    icon: 'settings',
    title: 'Настройки',
    text: 'Тема, адрес сервера, скрытые файлы и данные',
  },
];

const TOPIC_LABELS = {
  bug: 'Ошибка или сбой',
  install: 'Вопрос по установке',
  idea: 'Предложение по улучшению',
  docs: 'Неточность в документации',
  other: 'Другое',
};

const CONNECTION_LABELS = { usb: 'USB', wifi: 'Wi-Fi' };

export default function HomePage() {
  const { settings } = useSettings();
  const [rawDevices] = useLocalStorage(STORAGE_KEYS.devices, createInitialDevices, Array.isArray);
  const [fs] = useLocalStorage(STORAGE_KEYS.fs, createInitialFs, isValidFs);
  const [rawFeedback] = useLocalStorage(STORAGE_KEYS.feedback, [], Array.isArray);

  const devices = Array.isArray(rawDevices) ? rawDevices.filter((item) => item && typeof item === 'object') : [];
  const feedback = Array.isArray(rawFeedback) ? rawFeedback.filter((item) => item && typeof item === 'object') : [];
  const demoCount = devices.filter((item) => item.demo).length;
  const customCount = devices.length - demoCount;

  const localChildren = Array.isArray(fs?.local?.root?.children) ? fs.local.root.children : [];
  const visibleLocal = localChildren.filter((entry) => settings.showHidden || !String(entry.name).startsWith('.'));
  const hiddenCount = localChildren.length - visibleLocal.length;
  const localPreview = sortEntries(visibleLocal, 'name', 1).slice(0, 6);

  const phoneDevice = devices[0] || null;
  const phoneChildren = phoneDevice && fs?.phones?.[phoneDevice.id]?.root?.children
    ? fs.phones[phoneDevice.id].root.children
    : [];
  const usage = storageUsage();
  const latestTicket = feedback[0] || null;

  return (
    <div className="page overview-page">
      <div className="container">
        <header className="page-head">
          <div className="page-head__main">
            <span className="eyebrow">Рабочий стол</span>
            <h1>Обзор</h1>
            <p className="page-head__lead">
              Состояние демо-режима и быстрый переход к разделам приложения. Файлы, устройства, обращения и
              настройки хранятся в localStorage вашего браузера.
            </p>
          </div>
          <div className="page-head__aside">
            <span className="badge badge--accent">
              <span className="status-dot status-dot--pulse" />
              Демо-режим
            </span>
            <Link to="/explorer" className="btn btn--primary">
              <Icon name="layers" size={17} />
              Открыть проводник
            </Link>
          </div>
        </header>

        <section className="overview-stats" aria-label="Состояние приложения">
          <article className="overview-stat card">
            <span className="overview-stat__icon">
              <Icon name="smartphone" size={20} />
            </span>
            <div className="overview-stat__body">
              <p className="overview-stat__label">Устройства</p>
              <p className="overview-stat__value">{devices.length}</p>
              <p className="overview-stat__hint">
                демо: {demoCount} · вручную: {customCount}
              </p>
            </div>
            <Link to="/devices" className="overview-stat__link">
              Управлять
              <Icon name="arrowRight" size={14} />
            </Link>
          </article>

          <article className="overview-stat card">
            <span className="overview-stat__icon overview-stat__icon--green">
              <Icon name="monitor" size={20} />
            </span>
            <div className="overview-stat__body">
              <p className="overview-stat__label">Компьютер</p>
              <p className="overview-stat__value">{visibleLocal.length}</p>
              <p className="overview-stat__hint">
                {plural(visibleLocal.length, ['элемент', 'элемента', 'элементов'])} в корне демо-папки
              </p>
            </div>
            <Link to="/explorer" className="overview-stat__link">
              Открыть
              <Icon name="arrowRight" size={14} />
            </Link>
          </article>

          <article className="overview-stat card">
            <span className="overview-stat__icon overview-stat__icon--violet">
              <Icon name="hardDrive" size={20} />
            </span>
            <div className="overview-stat__body">
              <p className="overview-stat__label">Телефон</p>
              <p className="overview-stat__value">{phoneDevice ? phoneChildren.length : '—'}</p>
              <p className="overview-stat__hint">
                {phoneDevice
                  ? `${phoneDevice.model} · Android ${phoneDevice.android}`
                  : 'Устройство не выбрано'}
              </p>
            </div>
            <Link to={phoneDevice ? '/explorer' : '/devices'} className="overview-stat__link">
              {phoneDevice ? 'Открыть' : 'Добавить'}
              <Icon name="arrowRight" size={14} />
            </Link>
          </article>

          <article className="overview-stat card">
            <span className="overview-stat__icon overview-stat__icon--amber">
              <Icon name="database" size={20} />
            </span>
            <div className="overview-stat__body">
              <p className="overview-stat__label">Данные в браузере</p>
              <p className="overview-stat__value">{formatSize(usage)}</p>
              <p className="overview-stat__hint">
                {feedback.length
                  ? `${feedback.length} ${plural(feedback.length, ['обращение', 'обращения', 'обращений'])} в истории`
                  : 'обращений пока нет'}
              </p>
            </div>
            <Link to="/settings" className="overview-stat__link">
              Настроить
              <Icon name="arrowRight" size={14} />
            </Link>
          </article>
        </section>

        <div className="overview-layout">
          <div className="overview-main">
            <section className="card overview-section" aria-labelledby="overview-actions-title">
              <div className="section-inline-head">
                <div>
                  <h2 id="overview-actions-title">Быстрые действия</h2>
                  <p className="section-inline-head__sub">Основные разделы приложения</p>
                </div>
              </div>
              <div className="quick-actions">
                {QUICK_ACTIONS.map((action, index) => (
                  <Link
                    key={action.to}
                    to={action.to}
                    className="quick-action"
                    style={{ animationDelay: `${index * 45}ms` }}
                  >
                    <span className="quick-action__icon">
                      <Icon name={action.icon} size={20} />
                    </span>
                    <span className="quick-action__body">
                      <strong>{action.title}</strong>
                      <span>{action.text}</span>
                    </span>
                    <Icon name="chevronRight" size={17} className="quick-action__arrow" />
                  </Link>
                ))}
              </div>
            </section>

            <section className="card overview-section" aria-labelledby="overview-files-title">
              <div className="section-inline-head">
                <div>
                  <h2 id="overview-files-title">Содержимое панели «Компьютер»</h2>
                  <p className="section-inline-head__sub">
                    {visibleLocal.length
                      ? `${visibleLocal.length} ${plural(visibleLocal.length, ['элемент', 'элемента', 'элементов'])} в корне · показано до 6`
                      : 'Корневая папка пуста'}
                  </p>
                </div>
                <Link to="/explorer" className="btn btn--sm btn--secondary">
                  Открыть проводник
                  <Icon name="arrowRight" size={14} />
                </Link>
              </div>

              {localPreview.length === 0 ? (
                <div className="overview-empty">
                  <Icon name="folderOpen" size={24} />
                  <p>В корневой папке нет файлов. Откройте проводник, чтобы загрузить файл или создать папку.</p>
                </div>
              ) : (
                <ul className="overview-files">
                  {localPreview.map((entry) => {
                    const isFolder = entry.type === 'folder';
                    return (
                      <li className="overview-file" key={entry.name}>
                        <span className={`file-icon file-icon--${isFolder ? 'folder' : entry.kind}`}>
                          <Icon name={isFolder ? 'folder' : KIND_ICONS[entry.kind] || 'file'} size={16} />
                        </span>
                        <span className="overview-file__info">
                          <strong className="overview-file__name">{entry.name}</strong>
                          <span className="overview-file__meta">
                            {isFolder
                              ? `Папка · ${(entry.children || []).length} ${plural((entry.children || []).length, ['элемент', 'элемента', 'элементов'])}`
                              : KIND_LABELS[entry.kind] || 'Файл'}
                          </span>
                        </span>
                        <span className="overview-file__size">{isFolder ? '—' : formatSize(entry.size)}</span>
                        <span className="overview-file__date">{formatDate(entry.mtime)}</span>
                      </li>
                    );
                  })}
                </ul>
              )}
              {hiddenCount > 0 && (
                <p className="overview-files__note">
                  Скрыто элементов: {hiddenCount}. Включите показ скрытых файлов в{' '}
                  <Link to="/settings">настройках</Link>.
                </p>
              )}
            </section>
          </div>

          <aside className="overview-aside">
            <section className="card overview-section" aria-labelledby="overview-devices-title">
              <div className="section-inline-head">
                <div>
                  <h2 id="overview-devices-title">Устройства</h2>
                  <p className="section-inline-head__sub">
                    {devices.length ? `В списке: ${devices.length}` : 'Список пуст'}
                  </p>
                </div>
                <Link to="/devices" className="overview-section__link">
                  Все
                  <Icon name="chevronRight" size={14} />
                </Link>
              </div>
              {devices.length === 0 ? (
                <div className="overview-empty overview-empty--compact">
                  <Icon name="smartphone" size={22} />
                  <p>Устройств нет. Добавьте устройство в соответствующем разделе.</p>
                </div>
              ) : (
                <ul className="overview-devices">
                  {devices.slice(0, 4).map((device) => (
                    <li className="overview-device" key={device.id}>
                      <span className="overview-device__icon">
                        <Icon name="smartphone" size={17} />
                      </span>
                      <span className="overview-device__info">
                        <strong>{device.model}</strong>
                        <span>
                          {device.serial} · Android {device.android} · {CONNECTION_LABELS[device.connection] || '—'}
                        </span>
                      </span>
                      <span className={device.demo ? 'badge badge--accent' : 'badge badge--neutral'}>
                        {device.demo ? 'Демо' : 'Вручную'}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="card overview-section" aria-labelledby="overview-modes-title">
              <h2 id="overview-modes-title">Режимы работы</h2>
              <ul className="overview-facts">
                <li>
                  <span className="status-dot status-dot--ok" />
                  <div>
                    <strong>Демо-режим</strong>
                    <p>Клиентская часть SPA: данные в localStorage, копирование и загрузка имитируются.</p>
                  </div>
                </li>
                <li>
                  <span className="status-dot" />
                  <div>
                    <strong>Локальный сервер ADB</strong>
                    <p>
                      Запуск: <code>node server.js</code>, адрес <code>{settings.serverUrl}</code>. Подробнее — в{' '}
                      <Link to="/docs">документации</Link>.
                    </p>
                  </div>
                </li>
              </ul>
            </section>

            <section className="card overview-section" aria-labelledby="overview-feedback-title">
              <div className="section-inline-head">
                <div>
                  <h2 id="overview-feedback-title">Обращения</h2>
                  <p className="section-inline-head__sub">
                    {feedback.length
                      ? `В истории: ${feedback.length} из 5`
                      : 'История пуста'}
                  </p>
                </div>
                <Link to="/support" className="overview-section__link">
                  {latestTicket ? 'Все' : 'Написать'}
                  <Icon name="chevronRight" size={14} />
                </Link>
              </div>
              {latestTicket ? (
                <div className="overview-ticket">
                  <div className="overview-ticket__head">
                    <span className="overview-ticket__id">{latestTicket.id}</span>
                    <span className="overview-ticket__date">{formatDateShort(latestTicket.createdAt)}</span>
                  </div>
                  <strong className="overview-ticket__topic">
                    {TOPIC_LABELS[latestTicket.topic] || latestTicket.topic}
                  </strong>
                  <p className="overview-ticket__text">{latestTicket.message}</p>
                </div>
              ) : (
                <div className="overview-empty overview-empty--compact">
                  <Icon name="message" size={22} />
                  <p>Обращений пока нет. Форма поддержки проверит данные и покажет результат отправки.</p>
                </div>
              )}
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}
