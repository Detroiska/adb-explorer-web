import { Link } from 'react-router-dom';
import Icon from '../components/Icon.jsx';

export default function NotFoundPage() {
  return (
    <div className="page notfound-page">
      <div className="container">
        <div className="notfound card">
          <span className="notfound__code">404</span>
          <span className="notfound__icon">
            <Icon name="folderOpen" size={30} />
          </span>
          <h1>Такой страницы нет</h1>
          <p>
            Кажется, ссылка устарела или в адресе опечатка. Вернитесь на главную или откройте проводник — там
            всё на месте.
          </p>
          <div className="notfound__actions">
            <Link to="/" className="btn btn--primary">
              <Icon name="arrowLeft" size={16} />
              На главную
            </Link>
            <Link to="/explorer" className="btn btn--ghost">
              <Icon name="layers" size={16} />
              В проводник
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
