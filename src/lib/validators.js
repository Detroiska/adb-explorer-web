export const SERIAL_RE = /^[A-Za-z0-9._-]{4,32}$/;
export const FOLDER_NAME_RE = /^[^\\/:*?"<>|]+$/;

export function isSerial(value) {
  return SERIAL_RE.test(String(value || '').trim());
}

/** Валидация формы добавления устройства. Возвращает объект ошибок по полям. */
export function validateDevice(values, devices = []) {
  const errors = {};
  const model = values.model.trim();
  if (!model) errors.model = 'Укажите модель устройства.';
  else if (model.length < 2 || model.length > 40) errors.model = 'Модель должна содержать от 2 до 40 символов.';

  const serial = values.serial.trim();
  if (!serial) errors.serial = 'Укажите серийный номер.';
  else if (!isSerial(serial)) errors.serial = 'Допустимы латинские буквы, цифры, точка, дефис и подчёркивание (4–32 символа).';
  else if (devices.some((d) => String(d.serial || '').toLowerCase() === serial.toLowerCase())) {
    errors.serial = 'Устройство с таким серийным номером уже добавлено.';
  }

  if (!values.android) errors.android = 'Выберите версию Android.';

  const storage = Number(values.storage);
  if (values.storage === '' || Number.isNaN(storage)) errors.storage = 'Укажите объём памяти.';
  else if (!Number.isFinite(storage) || storage < 8 || storage > 2048) {
    errors.storage = 'Объём памяти должен быть от 8 до 2048 ГБ.';
  } else if (!Number.isInteger(storage)) {
    errors.storage = 'Объём памяти указывается целым числом.';
  }

  if (!['usb', 'wifi'].includes(values.connection)) errors.connection = 'Выберите тип подключения.';
  if (!values.usbDebugging) errors.usbDebugging = 'Без включённой отладки по USB подключение невозможно.';
  return errors;
}

/** Валидация формы настроек. */
export function validateSettings(values) {
  const errors = {};
  if (!['dark', 'light', 'system'].includes(values.theme)) errors.theme = 'Выберите тему оформления.';
  return errors;
}

/** Валидация имени новой папки в демо-проводнике. */
export function validateFolderName(value, existingNames = []) {
  const name = String(value || '').trim();
  if (!name) return 'Введите имя папки.';
  if (name.length < 2 || name.length > 40) return 'Имя должно содержать от 2 до 40 символов.';
  if (!FOLDER_NAME_RE.test(name)) return 'Нельзя использовать символы \\ / : * ? " < > |.';
  if (name.startsWith('.')) return 'Имя папки не может начинаться с точки.';
  if (existingNames.some((n) => n.toLowerCase() === name.toLowerCase())) return 'Папка с таким именем уже существует.';
  return '';
}
