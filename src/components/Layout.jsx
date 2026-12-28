import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import Logo from './Logo.jsx';
import Icon from './Icon.jsx';
import { GITHUB_URL } from '../lib/constants.js';

const NAV_ITEMS = [
  { to: '/', label: 'Проводник', end: true },
  { to: '/devices', label: 'Устройства' },
  { to: '/transfers', label: 'Передачи' },
  { to: '/docs', label: 'Документация' },
];

const PAGE_TITLES = {
  '/': 'Проводник',
  '/devices': 'Устройства',
  '/transfers': 'Передачи',
  '/docs': 'Документация',
  '/settings': 'Настройки',
};

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function Layout() {
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const title = PAGE_TITLES[location.pathname] || 'Страница не найдена';
    document.title = `${title} — ADB Explorer`;
  }, [location.pathname]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const handleKey = (event) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKey);
    };
  }, [menuOpen]);

  const skipToContent = () => {
    const main = document.getElementById('main');
    if (main) {
      main.focus({ preventScroll: true });
      main.scrollIntoView({ block: 'start' });
    }
  };

  const linkClass = ({ isActive }) => `nav__link ${isActive ? 'is-active' : ''}`;

  return (
    <div className="app-shell">
      <ScrollToTop />
      <button type="button" className="skip-link" onClick={skipToContent}>
        Перейти к содержимому
      </button>

      <header className="site-header">
        <div className="container site-header__inner">
          <Link to="/" className="brand" aria-label="ADB Explorer — в проводник">
            <Logo size={36} className="brand__logo" />
            <span className="brand__name">ADB Explorer</span>
          </Link>

          <nav className="nav nav--desktop" aria-label="Основная навигация">
            {NAV_ITEMS.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.end} className={linkClass}>
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="header-actions">
            <a
              className="icon-btn header-github"
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Исходный код на GitHub"
              title="GitHub"
            >
              <Icon name="github" size={19} />
            </a>
            <NavLink
              to="/settings"
              className={({ isActive }) => `icon-btn header-settings ${isActive ? 'is-active' : ''}`}
              aria-label="Настройки"
              title="Настройки"
            >
              <Icon name="settings" size={19} />
            </NavLink>
            <button
              type="button"
              className={`burger ${menuOpen ? 'is-open' : ''}`}
              aria-label={menuOpen ? 'Закрыть меню' : 'Открыть меню'}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav"
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              <span />
              <span />
              <span />
            </button>
          </div>
        </div>

        <nav
          id="mobile-nav"
          className={`nav nav--mobile ${menuOpen ? 'is-open' : ''}`}
          aria-label="Мобильная навигация"
          aria-hidden={!menuOpen}
          inert={!menuOpen}
        >
          <div className="nav--mobile__inner">
            {NAV_ITEMS.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.end} className={linkClass}>
                <span>{item.label}</span>
                <Icon name="chevronRight" size={18} />
              </NavLink>
            ))}
            <NavLink to="/settings" className={linkClass}>
              <span>Настройки</span>
              <Icon name="settings" size={18} />
            </NavLink>
            <a className="nav__link" href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
              <span>GitHub</span>
              <Icon name="external" size={18} />
            </a>
          </div>
        </nav>
      </header>

      <main id="main" className="site-main" tabIndex={-1}>
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="container site-footer__inner">
          <Link to="/" className="site-footer__brand">
            <Logo size={22} />
            <span>ADB Explorer</span>
          </Link>
          <span className="site-footer__note">Учебный проект · Веб-технологии в бизнесе · 2026</span>
          <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className="site-footer__link">
            GitHub
            <Icon name="external" size={13} />
          </a>
        </div>
      </footer>
    </div>
  );
}
