import { useEffect, useState } from 'react';
import Modal from '../Modal.jsx';
import Field from '../Field.jsx';
import Icon from '../Icon.jsx';
import { validateFolderName } from '../../lib/validators.js';

export default function CreateFolderModal({ open, onClose, defaultSide, sides, onCreate }) {
  const [name, setName] = useState('');
  const [side, setSide] = useState(defaultSide);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setName('');
      setSide(defaultSide);
      setError('');
    }
  }, [open, defaultSide]);

  const handleSubmit = (event) => {
    event.preventDefault();
    const target = sides.find((item) => item.id === side);
    const nextError = validateFolderName(name, target?.existingNames || []);
    if (nextError) {
      setError(nextError);
      return;
    }
    onCreate(name.trim(), side);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Новая папка"
      subtitle="Папка появится в текущем каталоге выбранной панели"
      size="sm"
      footer={
        <>
          <button type="button" className="btn btn--ghost" onClick={onClose}>
            Отмена
          </button>
          <button type="submit" form="create-folder-form" className="btn btn--primary">
            <Icon name="folderPlus" size={16} />
            Создать папку
          </button>
        </>
      }
    >
      <form id="create-folder-form" className="form" onSubmit={handleSubmit} noValidate>
        <Field label="Имя папки" htmlFor="folder-name" error={error} required>
          <input
            id="folder-name"
            name="folder-name"
            type="text"
            className="input"
            placeholder="Например, Отчёт_2026"
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              if (error) setError('');
            }}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'folder-name-error' : undefined}
            maxLength={40}
            autoComplete="off"
            data-autofocus
          />
        </Field>

        <Field label="Где создать" htmlFor="folder-side" hint="Будет использован текущий открытый путь в панели">
          <select
            id="folder-side"
            name="folder-side"
            className="select"
            value={side}
            onChange={(event) => {
              setSide(event.target.value);
              if (error) setError('');
            }}
          >
            {sides.map((item) => (
              <option key={item.id} value={item.id} disabled={item.disabled}>
                {item.label}
              </option>
            ))}
          </select>
        </Field>
      </form>
    </Modal>
  );
}
