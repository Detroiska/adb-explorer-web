import { Link } from 'react-router-dom';
import Icon from '../components/Icon.jsx';

export default function NotFoundPage() {
  return (
    <div className="page notfound-page">
      <div className="container">
        <div className="notfound card">
          <span className="notfound__code">404</span>
          <h1>Страница не найдена</h1>
          <p>Такого адреса нет.</p>
          <div className="notfound__actions">
            <Link to="/" className="btn btn--primary btn--sm">
              <Icon name="layers" size={14} />
              Проводник
            </Link>
            <Link to="/docs" className="btn btn--ghost btn--sm">
              Документация
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
