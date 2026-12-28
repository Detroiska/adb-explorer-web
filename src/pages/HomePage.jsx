import { Link } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import Reveal from '../components/Reveal.jsx';

const STATS = [
  { value: '2', label: 'панели в одном окне' },
  { value: '7', label: 'типов файлов с иконками' },
  { value: '0', label: 'зависимостей сервера' },
  { value: '100%', label: 'данных остаются локально' },
];

const FEATURES = [
  {
    icon: 'layers',
    title: 'Два проводника в одном окне',
    text: 'Компьютер и телефон рядом: папки, размеры, даты изменения и сортировка по любому столбцу.',
  },
  {
    icon: 'move',
    title: 'Drag & drop и пакетный выбор',
    text: 'Перетаскивайте файлы между панелями или отмечайте несколько элементов чекбоксами и копируйте одной кнопкой.',
  },
  {
    icon: 'eye',
    title: 'Предпросмотр без скачивания',
    text: 'Изображения и текст открываются в модальном окне прямо в интерфейсе — с типом, размером и датой файла.',
  },
  {
    icon: 'folderPlus',
    title: 'Папки и загрузка файлов',
    text: 'Создавайте папки с проверкой имени и загружайте файлы в текущий каталог выбранной панели.',
  },
  {
    icon: 'zap',
    title: 'Прозрачный прогресс',
    text: 'Каждая передача показывает маршрут, объём и прогресс-бар, а также может быть отменена на лету.',
  },
  {
    icon: 'shield',
    title: 'Локально и безопасно',
    text: 'Демо-режим хранит всё в localStorage, реальный сервер слушает только loopback-адрес 127.0.0.1.',
  },
];

const OLD_WAY = [
  'Отправлять файлы себе в мессенджер и скачивать на компьютер',
  'Искать «тот самый» кабель и разбираться с MTP',
  'Устанавливать тяжёлый клиент с драйверами',
  'Переименовывать и переносить файлы по одному',
];

const NEW_WAY = [
  'Компьютер и телефон в двух панелях рядом',
  'Перетаскивание файлов и пакетный выбор',
  'Предпросмотр изображений и текста в один клик',
  'Полностью локальная работа в браузере',
];

const STEPS = [
  {
    num: '01',
    icon: 'usb',
    title: 'Подключите телефон',
    text: 'Включите отладку по USB в настройках для разработчиков и соедините устройство кабелем с компьютером.',
  },
  {
    num: '02',
    icon: 'terminal',
    title: 'Запустите сервер или демо',
    text: 'Для реального ADB выполните node server.js. Для знакомства с интерфейсом достаточно демо-режима в браузере.',
  },
  {
    num: '03',
    icon: 'layers',
    title: 'Управляйте файлами',
    text: 'Копируйте файлы между панелями, создавайте папки, загружайте документы и открывайте предпросмотр.',
  },
];

export default function HomePage() {
  return (
    <div className="home-page">
      <section className="home-hero">
        <div className="container home-hero__grid">
          <div className="home-hero__content">
            <span className="eyebrow eyebrow--pill">
              <span className="status-dot status-dot--pulse" />
              Локальный веб-инструмент для Android
            </span>
            <h1>
              Файлы телефона — <span className="text-gradient">прямо в браузере</span>
            </h1>
            <p className="home-hero__lead">
              ADB Explorer показывает содержимое Android-устройства и компьютера в одном окне: просматривайте,
              перетаскивайте и копируйте файлы по USB — без облака и лишних программ.
            </p>
            <div className="home-hero__actions">
              <Link to="/explorer" className="btn btn--primary btn--lg">
                Открыть проводник
                <Icon name="arrowRight" size={18} />
              </Link>
              <Link to="/docs" className="btn btn--ghost btn--lg">
                <Icon name="book" size={18} />
                Как подключить
              </Link>
            </div>
            <ul className="hero-points">
              <li>
                <Icon name="check" size={16} />
                Демо без телефона
              </li>
              <li>
                <Icon name="check" size={16} />
                Без облака и регистрации
              </li>
              <li>
                <Icon name="check" size={16} />
                Windows, macOS, Linux
              </li>
            </ul>
          </div>

          <div className="hero-visual" aria-hidden="true">
            <div className="hero-glow hero-glow--a" />
            <div className="hero-glow hero-glow--b" />

            <div className="mock-window">
              <div className="mock-window__bar">
                <span className="mock-dots">
                  <span />
                  <span />
                  <span />
                </span>
                <span className="mock-window__title">ADB Explorer — Проводник</span>
                <span className="mock-device">
                  <span className="status-dot status-dot--pulse" />
                  Pixel 8 Pro
                </span>
              </div>

              <div className="mock-window__body">
                <div className="mock-pane">
                  <div className="mock-pane__head">
                    <Icon name="monitor" size={14} />
                    Компьютер
                  </div>
                  <div className="mock-row mock-row--folder">
                    <Icon name="folder" size={15} />
                    <span>Фото</span>
                    <em>4</em>
                  </div>
                  <div className="mock-row">
                    <span className="file-icon file-icon--image">
                      <Icon name="image" size={13} />
                    </span>
                    <span>горы_осень.jpg</span>
                    <em>2,4 МБ</em>
                  </div>
                  <div className="mock-row mock-row--selected">
                    <span className="file-icon file-icon--image">
                      <Icon name="image" size={13} />
                    </span>
                    <span>ночной_город.jpg</span>
                    <em>3,1 МБ</em>
                  </div>
                  <div className="mock-row">
                    <span className="file-icon file-icon--text">
                      <Icon name="text" size={13} />
                    </span>
                    <span>заметки.txt</span>
                    <em>1 КБ</em>
                  </div>
                </div>

                <div className="mock-arrows">
                  <span>
                    <Icon name="arrowRight" size={15} />
                  </span>
                </div>

                <div className="mock-pane">
                  <div className="mock-pane__head">
                    <Icon name="smartphone" size={14} />
                    Телефон
                  </div>
                  <div className="mock-row mock-row--folder">
                    <Icon name="folder" size={15} />
                    <span>DCIM</span>
                    <em>12</em>
                  </div>
                  <div className="mock-row">
                    <span className="file-icon file-icon--image">
                      <Icon name="image" size={13} />
                    </span>
                    <span>IMG_20261214.jpg</span>
                    <em>3,4 МБ</em>
                  </div>
                  <div className="mock-row">
                    <span className="file-icon file-icon--video">
                      <Icon name="video" size={13} />
                    </span>
                    <span>VID_20261220.mp4</span>
                    <em>84 МБ</em>
                  </div>
                  <div className="mock-row mock-row--selected">
                    <span className="file-icon file-icon--audio">
                      <Icon name="audio" size={13} />
                    </span>
                    <span>lofi_beat.mp3</span>
                    <em>5,2 МБ</em>
                  </div>
                </div>
              </div>

              <div className="mock-transfer">
                <div className="mock-transfer__top">
                  <span className="mock-transfer__name">
                    <Icon name="copy" size={13} />
                    ночной_город.jpg
                  </span>
                  <span>72%</span>
                </div>
                <div className="mock-progress">
                  <span className="mock-progress__fill" />
                </div>
              </div>
            </div>

            <div className="hero-chip hero-chip--a">
              <span className="status-dot status-dot--pulse" />
              ADB подключён
            </div>
            <div className="hero-chip hero-chip--b">
              <Icon name="shield" size={14} />
              Локально · без облака
            </div>
          </div>
        </div>
      </section>

      <section className="home-stats" aria-label="Ключевые цифры">
        <div className="container">
          <div className="stats-grid">
            {STATS.map((stat) => (
              <div className="stat" key={stat.label}>
                <strong>{stat.value}</strong>
                <span>{stat.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <Reveal className="section-head">
            <span className="eyebrow">Проблема и решение</span>
            <h2>Перекинуть файл с телефона — всё ещё квест?</h2>
            <p>
              Кабель, драйверы, мессенджеры и облака — типичный путь, который занимает время и не всегда
              заканчивается нужным файлом. ADB Explorer упрощает его до одного окна в браузере.
            </p>
          </Reveal>

          <div className="compare-grid">
            <Reveal className="compare-card compare-card--old">
              <span className="compare-card__tag">
                <Icon name="alert" size={16} />
                Обычный путь
              </span>
              <ul>
                {OLD_WAY.map((item) => (
                  <li key={item}>
                    <span className="compare-card__mark">
                      <Icon name="close" size={13} />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </Reveal>

            <Reveal className="compare-card compare-card--new" delay={100}>
              <span className="compare-card__tag">
                <Icon name="sparkles" size={16} />
                С ADB Explorer
              </span>
              <ul>
                {NEW_WAY.map((item) => (
                  <li key={item}>
                    <span className="compare-card__mark">
                      <Icon name="check" size={13} />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="section section--alt">
        <div className="container">
          <Reveal className="section-head">
            <span className="eyebrow">Возможности</span>
            <h2>Всё, что нужно для обмена файлами</h2>
            <p>Шесть ключевых возможностей клиентской части — от двухпанельного проводника до безопасного предпросмотра.</p>
          </Reveal>

          <div className="features-grid">
            {FEATURES.map((feature, index) => (
              <Reveal as="article" className="feature-card" key={feature.title} delay={(index % 3) * 80}>
                <span className="feature-card__icon">
                  <Icon name={feature.icon} size={22} />
                </span>
                <h3>{feature.title}</h3>
                <p>{feature.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <Reveal className="section-head">
            <span className="eyebrow">Как это работает</span>
            <h2>Три шага до порядка в файлах</h2>
          </Reveal>

          <div className="steps-grid">
            {STEPS.map((step, index) => (
              <Reveal className="step-card" key={step.num} delay={index * 90}>
                <div className="step-card__top">
                  <span className="step-card__num">{step.num}</span>
                  <span className="step-card__icon">
                    <Icon name={step.icon} size={22} />
                  </span>
                </div>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--demo">
        <div className="container">
          <Reveal className="demo-cta">
            <div className="demo-cta__content">
              <span className="eyebrow">Демо-режим</span>
              <h2>Нет телефона под рукой? Проводник всё равно работает</h2>
              <p>
                Демо-проводник с папками, копированием, передачами и предпросмотром. Файлы и настройки хранятся
                только в вашем браузере — можно смело экспериментировать.
              </p>
              <div className="demo-cta__actions">
                <Link to="/explorer" className="btn btn--primary btn--lg">
                  Попробовать демо
                  <Icon name="arrowRight" size={18} />
                </Link>
                <Link to="/devices" className="btn btn--ghost btn--lg">
                  <Icon name="smartphone" size={18} />
                  Добавить устройство
                </Link>
              </div>
            </div>

            <div className="demo-cta__art" aria-hidden="true">
              <div className="cta-phone">
                <Icon name="smartphone" size={54} />
                <span className="cta-phone__pulse" />
              </div>
              <div className="cta-chip cta-chip--1">
                <span className="file-icon file-icon--image">
                  <Icon name="image" size={13} />
                </span>
                IMG_2026.jpg
              </div>
              <div className="cta-chip cta-chip--2">
                <span className="file-icon file-icon--text">
                  <Icon name="text" size={13} />
                </span>
                заметки.txt
              </div>
              <div className="cta-chip cta-chip--3">
                <span className="file-icon file-icon--audio">
                  <Icon name="audio" size={13} />
                </span>
                lofi_beat.mp3
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
