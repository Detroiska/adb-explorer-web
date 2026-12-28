import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import CodeBlock from '../components/CodeBlock.jsx';

const SECTIONS = [
  { id: 'quickstart', label: 'Запуск' },
  { id: 'connect', label: 'Подключение телефона' },
  { id: 'modes', label: 'Режимы работы' },
];

export default function DocsPage() {
  const [activeSection, setActiveSection] = useState('quickstart');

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
            <h1>Документация</h1>
            <p className="page-head__lead">Запуск демо-версии и подключение Android-устройства через ADB.</p>
          </div>
          <div className="page-head__aside">
            <Link to="/" className="btn btn--primary">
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
                  <span className="docs-toc__num">{index + 1}</span>
                  {section.label}
                </button>
              ))}
            </nav>
          </aside>

          <div className="docs-content">
            <section id="quickstart" className="docs-section card">
              <h2>Запуск</h2>
              <p>
                Нужен Node.js 20.19+. Демо-режим работает в браузере без телефона и сервера.
              </p>
              <CodeBlock title="Демо-режим" code={`cd frontend\nnpm install\nnpm run dev\n\n# http://localhost:5173`} />
              <p>Производственная сборка:</p>
              <CodeBlock title="Сборка" code={`npm run build\nnpm run preview`} />
            </section>

            <section id="connect" className="docs-section card">
              <h2>Подключение телефона</h2>
              <p>
                Для реальной работы нужны Node.js 18+, <code>adb</code> в PATH (или переменная{' '}
                <code>ADB_PATH</code>), Android 6.0+ и включённая отладка по USB.
              </p>
              <ol className="docs-steps">
                <li>
                  <span>1</span>
                  <p>Включите режим разработчика: «О телефоне» → семь раз нажмите на «Номер сборки».</p>
                </li>
                <li>
                  <span>2</span>
                  <p>Включите «Отладка по USB» и подключите телефон кабелем для передачи данных.</p>
                </li>
                <li>
                  <span>3</span>
                  <p>Подтвердите на телефоне запрос «Разрешить отладку по USB».</p>
                </li>
                <li>
                  <span>4</span>
                  <p>Проверьте, что компьютер видит устройство:</p>
                </li>
              </ol>
              <CodeBlock
                title="Проверка подключения"
                code={`adb devices -l\n\n# List of devices attached\n# 38211FDH3004AB   device  model:Pixel_8_Pro`}
              />
              <p>Затем запустите локальный сервер из корня репозитория:</p>
              <CodeBlock title="Локальный сервер" code={`node server.js\n\n# http://127.0.0.1:8787`} />
            </section>

            <section id="modes" className="docs-section card">
              <h2>Режимы работы</h2>
              <div className="mode-grid">
                <article className="mode-card mode-card--accent">
                  <h3>Демо-режим</h3>
                  <p>
                    Клиентская часть SPA: файлы и настройки хранятся в localStorage, копирование и загрузка
                    имитируются.
                  </p>
                  <ul>
                    <li>5 разделов и адаптивная вёрстка</li>
                    <li>Формы с валидацией HTML5 и JS</li>
                    <li>Журнал передач в браузере</li>
                  </ul>
                </article>
                <article className="mode-card">
                  <h3>Локальный сервер ADB</h3>
                  <p>
                    Node.js-сервер без внешних зависимостей выполняет реальные операции с устройством и имеет
                    собственный веб-интерфейс.
                  </p>
                  <ul>
                    <li>GET /api/devices, /api/phone/list, /api/local/list</li>
                    <li>POST /api/transfer, /api/upload, /api/cancel</li>
                    <li>GET /api/events — прогресс передач (SSE)</li>
                  </ul>
                </article>
              </div>
              <p>
                Сервер отвечает только на запросы к 127.0.0.1 / localhost, не выдаёт CORS-заголовков и отдаёт
                превью с защитой от выполнения скриптов.
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
