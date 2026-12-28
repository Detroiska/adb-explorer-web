import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import CodeBlock from '../components/CodeBlock.jsx';

const SECTIONS = [
  { id: 'quickstart', label: 'Запуск' },
  { id: 'server', label: 'Локальный сервер' },
  { id: 'api', label: 'API' },
];

const API_ROWS = [
  ['GET', '/api/devices', 'Список ADB-устройств'],
  ['GET', '/api/phone/list', 'Каталог на устройстве: ?device=&path='],
  ['GET', '/api/local/list', 'Локальный каталог: ?path='],
  ['GET', '/api/events', 'SSE: устройства, статусы, прогресс'],
  ['POST', '/api/transfer', 'Копирование: {source, dest, name}'],
  ['POST', '/api/upload', 'Загрузка файла: ?side=&path=&name='],
  ['POST', '/api/cancel', 'Отмена передачи: {id}'],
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
      { rootMargin: '-90px 0px -65% 0px', threshold: 0 },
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
        <div className="view-head">
          <h1>Документация</h1>
          <div className="view-head__aside">
            <Link to="/" className="btn btn--sm btn--secondary">
              <Icon name="layers" size={15} />
              Проводник
            </Link>
          </div>
        </div>

        <div className="docs-layout">
          <aside className="docs-toc card" aria-label="Содержание документации">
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
                Node.js 20.19+. Демо-режим работает без сервера, данные хранятся в <code>localStorage</code>.
              </p>
              <CodeBlock
                title="frontend"
                code={`npm install\nnpm run dev       # http://localhost:5173\nnpm run build     # dist/\nnpm run preview`}
              />
            </section>

            <section id="server" className="docs-section card">
              <h2>Локальный сервер</h2>
              <p>
                Node.js 18+, <code>adb</code> в <code>PATH</code> (или <code>ADB_PATH</code>), включённая отладка по
                USB.
              </p>
              <CodeBlock
                title="ADB + сервер"
                code={`adb devices -l\nnode server.js    # http://127.0.0.1:8787`}
              />
              <p>
                Сервер без внешних зависимостей: слушает только <code>127.0.0.1</code>, без CORS, прогресс передач
                через SSE. Тесты: <code>npm test</code>.
              </p>
            </section>

            <section id="api" className="docs-section card">
              <h2>API</h2>
              <div className="table-wrap">
                <table className="api-table">
                  <thead>
                    <tr>
                      <th scope="col">Метод</th>
                      <th scope="col">Endpoint</th>
                      <th scope="col">Описание</th>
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
          </div>
        </div>
      </div>
    </div>
  );
}
