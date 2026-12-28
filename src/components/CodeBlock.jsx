import { useEffect, useRef, useState } from 'react';
import Icon from './Icon.jsx';

function fallbackCopy(text) {
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.opacity = '0';
  document.body.appendChild(area);
  area.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }
  document.body.removeChild(area);
  return ok;
}

export default function CodeBlock({ code, title = 'Терминал' }) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const handleCopy = async () => {
    let ok = false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(code);
        ok = true;
      }
    } catch {
      ok = false;
    }
    if (!ok) ok = fallbackCopy(code);
    if (ok) {
      setCopied(true);
      window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="codeblock">
      <div className="codeblock__head">
        <span className="codeblock__title">
          <Icon name="terminal" size={15} />
          {title}
        </span>
        <button
          type="button"
          className={`codeblock__copy ${copied ? 'is-copied' : ''}`}
          onClick={handleCopy}
          aria-label="Скопировать команду"
        >
          <Icon name={copied ? 'check' : 'copy'} size={14} />
          {copied ? 'Скопировано' : 'Копировать'}
        </button>
      </div>
      <pre className="codeblock__pre">
        <code>{code}</code>
      </pre>
    </div>
  );
}
