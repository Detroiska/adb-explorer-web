import Icon from './Icon.jsx';

/**
 * Обёртка поля формы: подпись, подсказка и сообщение об ошибке.
 * Для связи с полем используйте id = htmlFor и aria-describedby:
 *   error ? `${id}-error` : hint ? `${id}-hint` : undefined
 */
export default function Field({ label, htmlFor, error, hint, required = false, children, className = '' }) {
  return (
    <div className={`field ${error ? 'field--error' : ''} ${className}`.trim()}>
      <label className="field__label" htmlFor={htmlFor}>
        {label}
        {required && (
          <span className="field__req" aria-hidden="true">
            {' '}
            *
          </span>
        )}
      </label>
      {children}
      {hint && !error && (
        <p className="field__hint" id={`${htmlFor}-hint`}>
          {hint}
        </p>
      )}
      {error && (
        <p className="field__error" id={`${htmlFor}-error`} role="alert">
          <Icon name="alert" size={14} />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}
