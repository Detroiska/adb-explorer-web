import Modal from '../Modal.jsx';
import Icon from '../Icon.jsx';
import { KIND_ICONS, KIND_LABELS } from '../../data/demo.js';
import { formatSize, formatDate, assetUrl } from '../../lib/format.js';

export default function PreviewModal({ preview, onClose }) {
  if (!preview) return null;
  const { entry } = preview;
  const isImage = entry.kind === 'image' && entry.asset;
  const isText = entry.kind === 'text' && typeof entry.content === 'string';

  return (
    <Modal
      open={Boolean(preview)}
      onClose={onClose}
      title={entry.name}
      subtitle={`${KIND_LABELS[entry.kind] || 'Файл'} · ${entry.type === 'folder' ? 'папка' : formatSize(entry.size)} · ${formatDate(entry.mtime)}`}
      size="lg"
    >
      <div className="preview">
        {isImage && (
          <div className="preview__media">
            <img
              src={entry.asset.startsWith('http') ? entry.asset : assetUrl(entry.asset)}
              alt={`Предпросмотр: ${entry.name}`}
            />
          </div>
        )}
        {isText && <pre className="preview__text">{entry.content}</pre>}
        {!isImage && !isText && (
          <div className="preview__placeholder">
            <span className={`preview__placeholder-icon file-icon--${entry.kind}`}>
              <Icon name={KIND_ICONS[entry.kind] || 'file'} size={34} />
            </span>
            <h3>Предпросмотр недоступен</h3>
            <p>
              Тип файла: {KIND_LABELS[entry.kind] || 'Файл'}. В локальном режиме с ADB файл открывается в
              браузере или скачивается.
            </p>
          </div>
        )}
      </div>
      <div className="preview__foot">
        <span className="preview__badge">
          <Icon name="info" size={13} />
          demo · файл не покидает браузер
        </span>
        <button type="button" className="btn btn--sm btn--secondary" onClick={onClose}>
          Закрыть
        </button>
      </div>
    </Modal>
  );
}
