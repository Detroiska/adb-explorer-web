import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import CodeBlock from '../components/CodeBlock.jsx';
import Accordion from '../components/Accordion.jsx';
import { GITHUB_URL } from '../lib/constants.js';

const SECTIONS = [
  { id: 'requirements', label: 'Требования' },
  { id: 'quickstart', label: 'Быстрый старт' },
  { id: 'connect', label: 'Подключение телефона' },
  { id: 'modes', label: 'Режимы работы' },
  { id: 'security', label: 'Безопасность' },
  { id: 'faq', label: 'Вопросы и ответы' },
];

const REQUIREMENTS = [
  {
    icon: 'terminal',
    title: 'Node.js 18+',
    text: 'Нужен для локального сервера и сборки фронтенда. Для демо-режима в браузере не требуется.',
  },
  {
    icon: 'usb',
    title: 'ADB в PATH',
    text: 'Утилита adb из Android SDK Platform-Tools. Альтернативный путь можно задать переменной ADB_PATH.',
  },
  {
    icon: 'smartphone',
    title: 'Android 6.0+',
    text: 'На устройстве включена отладка по USB и подтверждён запрос на авторизацию компьютера.',
  },
  {
    icon: 'monitor',
    title: 'Современный браузер',
    text: 'Chrome, Edge, Firefox или Safari последних версий с поддержкой ES-модулей.',
  },
];

const API_ROWS = [
  ['GET', '/api/devices', 'Список найденных ADB-устройств и корневые каталоги'],
  ['GET', '/api/phone/list', 'Содержимое каталога на подключённом телефоне'],
  ['GET', '/api/local/list', 'Содержимое каталога на компьютере'],
  ['POST', '/api/transfer', 'Запуск копирования между компьютером и телефоном'],
  ['POST', '/api/upload', 'Потоковая загрузка файла в выбранный каталог'],
  ['GET', '/api/events', 'SSE-поток: устройства, статусы и прогресс передач'],
  ['POST', '/api/cancel', 'Отмена активной передачи'],
];

const FAQ_ITEMS = [
  {
    question: 'Почему в обычном браузере не видно моего телефона?',
    answer: (
      <p>
        Браузер не имеет прямого доступа к ADB и USB-устройствам. Для реальной работы с телефоном нужен
        локальный сервер: запустите <code>node server.js</code> из корня проекта и откройте интерфейс на
        <code>127.0.0.1:8787</code>. На GitHub Pages доступен только демо-режим.
      </p>
    ),
  },
  {
    question: 'Демо-режим отправляет мои файлы куда-нибудь?',
    answer: (
      <p>
        Нет. Демо-режим полностью клиентский: файловая система, устройства, обращения и настройки хранятся в
        <code>localStorage</code> вашего браузера, а внешние запросы не выполняются. Копирование и загрузка
        имитируются с анимацией прогресса.
      </p>
    ),
  },
  {
    question: 'Можно ли пользоваться сайтом с телефона?',
    answer: (
      <p>
        Да, все страницы адаптированы под три диапазона ширины: до 768 px, 768–992 px и больше 992 px. В
        проводнике на узких экранах панели «Компьютер» и «Телефон» складываются друг под друга, а дата
        изменения скрывается, чтобы таблица оставалась читаемой.
      </p>
    ),
  },
  {
    question: 'Какие файлы можно открыть в предпросмотре?',
    answer: (
      <p>
        В локальном режиме браузер показывает изображения, видео, аудио, PDF и текстовые файлы. В демо-режиме
        доступны изображения из примеров и текстовые файлы; для остальных типов выводится понятная заглушка с
        описанием файла.
      </p>
    ),
  },
  {
    question: 'Как сбросить демо-данные к исходному состоянию?',
    answer: (
      <p>
        Откройте <Link to="/settings">Настройки</Link> и используйте кнопки сброса в блоке «Данные в браузере»
        или в проводнике нажмите «Сбросить демо». Можно сбросить только файловую систему, только устройства,
        историю обращений или все данные сразу.
      </p>
    ),
  },
  {
    question: 'Где посмотреть исходный код и сообщить об ошибке?',
    answer: (
      <p>
        Исходный код опубликован в{' '}
        <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
          репозитории на GitHub
        </a>
        . Сообщить о проблеме или предложить идею можно в{' '}
        <a href={`${GITHUB_URL}/issues`} target="_blank" rel="noopener noreferrer">
          GitHub Issues
        </a>{' '}
        или через <Link to="/support">форму поддержки</Link>.
      </p>
    ),
  },
];

export default function DocsPage() {
  const [activeSection, setActiveSection] = useState('requirements');

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveSection(entry.target.id);
        });
      },
      { rootMargin: '-110px 0px -60% 0px', threshold: 0 },
    );
    SECTIONS.forEach((section) => {
      const element = document.getElementById(section.id);
      if (element) observer.observe(element);
    });
    return () => observer.disconnect();
  }, []);

  const scrollTo = (id) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setActiveSection(id);
    }
  };

  return (
    <div className="page docs-page">
      <div className="container">
        <header className="page-head">
          <div className="page-head__main">
            <span className="eyebrow">Руководство</span>
            <h1>Документация</h1>
            <p className="page-head__lead">
              Как устроен ADB Explorer, как запустить демо-версию и подключить реальный Android-телефон через ADB.
              Всё необходимое — на одной странице.
            </p>
          </div>
          <div className="page-head__aside">
            <Link to="/explorer" className="btn btn--primary">
              <Icon name="layers" size={17} />
              Открыть проводник
            </Link>
          </div>
        </header>

        <div className="docs-layout">
          <aside className="docs-toc card" aria-label="Содержание документации">
            <p className="docs-toc__title">Содержание</p>
            <nav className="docs-toc__nav">
              {SECTIONS.map((section, index) => (
                <button
                  key={section.id}
                  type="button"
                  className={`docs-toc__link ${activeSection === section.id ? 'is-active' : ''}`}
                  onClick={() => scrollTo(section.id)}
                >
                  <span className="docs-toc__num">{String(index + 1).padStart(2, '0')}</span>
                  {section.label}
                </button>
              ))}
            </nav>
            <div className="docs-toc__note">
              <Icon name="info" size={15} />
              <span>Демо-версия работает без установки — откройте проводник и попробуйте.</span>
            </div>
          </aside>

          <div className="docs-content">
            <section id="requirements" className="docs-section card">
              <div className="docs-section__head">
                <span className="docs-section__num">01</span>
                <h2>Требования</h2>
              </div>
              <p>
                Для демо-режима достаточно современного браузера. Для реальной работы с устройством понадобятся
                Node.js и ADB.
              </p>
              <div className="requirements-grid">
                {REQUIREMENTS.map((item) => (
                  <div className="requirement" key={item.title}>
                    <span className="requirement__icon">
                      <Icon name={item.icon} size={20} />
                    </span>
                    <div>
                      <h3>{item.title}</h3>
                      <p>{item.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section id="quickstart" className="docs-section card">
              <div className="docs-section__head">
                <span className="docs-section__num">02</span>
                <h2>Быстрый старт</h2>
              </div>
              <p>Демо-версия клиентской части запускается тремя командами из папки <code>frontend</code>:</p>
              <CodeBlock
                title="Демо-режим (React + Vite)"
                code={`cd frontend\nnpm install\nnpm run dev\n\n# приложение откроется на http://localhost:5173`}
              />
              <p>Производственная сборка и её локальная проверка:</p>
              <CodeBlock title="Сборка" code={`npm run build\nnpm run preview`} />
              <p>
                Готовый каталог <code>frontend/dist</code> можно опубликовать на GitHub Pages или любом
                статическом хостинге. В репозитории уже есть workflow GitHub Actions для автоматической
                публикации.
              </p>
            </section>

            <section id="connect" className="docs-section card">
              <div className="docs-section__head">
                <span className="docs-section__num">03</span>
                <h2>Подключение телефона</h2>
              </div>
              <p>Чтобы проводник увидел реальное устройство, выполните пять шагов:</p>
              <ol className="docs-steps">
                <li>
                  <span>1</span>
                  <p>
                    Откройте «Настройки» → «О телефоне» и семь раз нажмите на «Номер сборки», чтобы включить
                    режим разработчика.
                  </p>
                </li>
                <li>
                  <span>2</span>
                  <p>В появившемся разделе «Для разработчиков» включите «Отладка по USB».</p>
                </li>
                <li>
                  <span>3</span>
                  <p>
                    Подключите телефон кабелем с поддержкой передачи данных и подтвердите на экране телефона
                    запрос «Разрешить отладку по USB».
                  </p>
                </li>
                <li>
                  <span>4</span>
                  <p>Проверьте, что компьютер видит устройство:</p>
                </li>
              </ol>
              <CodeBlock title="Проверка подключения" code={`adb devices -l\n\n# List of devices attached\n# 38211FDH3004AB   device  product:husky model:Pixel_8_Pro`} />
              <ol className="docs-steps docs-steps--continue" start={5}>
                <li>
                  <span>5</span>
                  <p>
                    Запустите локальный сервер и откройте его адрес в браузере:
                  </p>
                </li>
              </ol>
              <CodeBlock title="Локальный сервер" code={`# из корня репозитория\nnode server.js\n\n# сервер запустится на http://127.0.0.1:8787`} />
              <p>
                Если <code>adb</code> не найден в <code>PATH</code>, укажите полный путь к нему в переменной
                окружения <code>ADB_PATH</code>.
              </p>
            </section>

            <section id="modes" className="docs-section card">
              <div className="docs-section__head">
                <span className="docs-section__num">04</span>
                <h2>Режимы работы</h2>
              </div>
              <div className="mode-grid">
                <article className="mode-card mode-card--accent">
                  <span className="mode-card__badge">
                    <Icon name="sparkles" size={14} />
                    Демо-режим
                  </span>
                  <h3>Без телефона и сервера</h3>
                  <p>
                    Клиентская часть SPA с виртуальной файловой системой. Подходит для презентации и проверки
                    интерфейса: копирование, загрузка, создание папок и предпросмотр работают на данных из
                    localStorage.
                  </p>
                  <ul>
                    <li>6 маршрутов и адаптивная вёрстка</li>
                    <li>Формы с валидацией HTML5 + JS</li>
                    <li>Имитация передач с прогрессом и отменой</li>
                  </ul>
                </article>
                <article className="mode-card">
                  <span className="mode-card__badge mode-card__badge--neutral">
                    <Icon name="usb" size={14} />
                    Локальный режим
                  </span>
                  <h3>Реальный Android через ADB</h3>
                  <p>
                    Node.js-сервер без внешних зависимостей работает с ADB на вашем компьютере. Сервер
                    обслуживает собственный веб-интерфейс и REST/SSE API; React-клиент в этой версии работает с
                    демо-данными.
                  </p>
                  <ul>
                    <li>Только loopback-соединения</li>
                    <li>Потоковые передачи и отмена</li>
                    <li>Кэш превью в системном temp</li>
                  </ul>
                </article>
              </div>
              <h3 className="docs-subtitle">Основные endpoint&apos;ы локального сервера</h3>
              <div className="table-wrap">
                <table className="api-table">
                  <thead>
                    <tr>
                      <th scope="col">Метод</th>
                      <th scope="col">Endpoint</th>
                      <th scope="col">Назначение</th>
                    </tr>
                  </thead>
                  <tbody>
                    {API_ROWS.map(([method, endpoint, purpose]) => (
                      <tr key={endpoint}>
                        <td>
                          <span className={`method method--${method.toLowerCase()}`}>{method}</span>
                        </td>
                        <td>
                          <code>{endpoint}</code>
                        </td>
                        <td>{purpose}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section id="security" className="docs-section card">
              <div className="docs-section__head">
                <span className="docs-section__num">05</span>
                <h2>Безопасность</h2>
              </div>
              <div className="security-grid">
                <div className="security-item">
                  <span className="security-item__icon">
                    <Icon name="lock" size={19} />
                  </span>
                  <h3>Только loopback</h3>
                  <p>Сервер отвечает только на запросы к 127.0.0.1 и localhost и проверяет заголовок Host.</p>
                </div>
                <div className="security-item">
                  <span className="security-item__icon">
                    <Icon name="shield" size={19} />
                  </span>
                  <h3>Без CORS</h3>
                  <p>Сторонний сайт не сможет отправить POST-запрос без preflight, а CORS-заголовки не выдаются.</p>
                </div>
                <div className="security-item">
                  <span className="security-item__icon">
                    <Icon name="eye" size={19} />
                  </span>
                  <h3>Безопасные превью</h3>
                  <p>Ответы отдаются с nosniff, SVG изолируется в песочнице и не исполняет скрипты.</p>
                </div>
                <div className="security-item">
                  <span className="security-item__icon">
                    <Icon name="database" size={19} />
                  </span>
                  <h3>Локальные данные</h3>
                  <p>В демо-режиме всё хранится в localStorage браузера, без аналитики и внешних запросов.</p>
                </div>
              </div>
            </section>

            <section id="faq" className="docs-section card">
              <div className="docs-section__head">
                <span className="docs-section__num">06</span>
                <h2>Вопросы и ответы</h2>
              </div>
              <Accordion items={FAQ_ITEMS} defaultOpen={0} />
              <div className="docs-cta">
                <div>
                  <h3>Не нашли ответ?</h3>
                  <p>Напишите в поддержку — форма проверит данные и покажет результат отправки.</p>
                </div>
                <Link to="/support" className="btn btn--primary">
                  <Icon name="message" size={16} />
                  Задать вопрос
                </Link>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
