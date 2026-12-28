import { useId, useState } from 'react';
import Icon from './Icon.jsx';

export default function Accordion({ items, defaultOpen = 0 }) {
  const [openIndex, setOpenIndex] = useState(defaultOpen);
  const baseId = useId().replace(/:/g, '');

  return (
    <div className="accordion">
      {items.map((item, index) => {
        const isOpen = openIndex === index;
        const buttonId = `${baseId}-trigger-${index}`;
        const panelId = `${baseId}-panel-${index}`;
        return (
          <div className={`accordion__item ${isOpen ? 'is-open' : ''}`} key={item.question}>
            <h3 className="accordion__heading">
              <button
                type="button"
                id={buttonId}
                className="accordion__trigger"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenIndex(isOpen ? -1 : index)}
              >
                <span>{item.question}</span>
                <span className="accordion__chevron">
                  <Icon name="chevronDown" size={18} />
                </span>
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              aria-hidden={!isOpen}
              className="accordion__panel"
            >
              <div className="accordion__panel-inner">
                <div className="accordion__content">{item.answer}</div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
