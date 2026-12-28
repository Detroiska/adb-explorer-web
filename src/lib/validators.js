export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const SERIAL_RE = /^[A-Za-z0-9._-]{4,32}$/;
export const FOLDER_NAME_RE = /^[^\\/:*?"<>|]+$/;

export function isEmail(value) {
  return EMAIL_RE.test(String(value || '').trim());
}

export function isHttpUrl(value) {
  try {
    const url = new URL(String(value || '').trim());
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

export function isSerial(value) {
  return SERIAL_RE.test(String(value || '').trim());
}

export function isFolderName(value) {
  const name = String(value || '').trim();
  return name.length >= 2 && name.length <= 40 && FOLDER_NAME_RE.test(name) && !name.startsWith('.');
}

export function isIsoDateInPastOrToday(value) {
  if (!value) return false;
  const date = new Date(`${value}T23:59:59`);
  if (Number.isNaN(date.getTime())) return false;
  const today = new Date();
  today.setHours(23, 59, 59, 999);
  return date.getTime() <= today.getTime();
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
  else if (devices.some((d) => d.serial.toLowerCase() === serial.toLowerCase())) {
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

  if (!values.connection) errors.connection = 'Выберите тип подключения.';
  if (!values.usbDebugging) errors.usbDebugging = 'Без включённой отладки по USB подключение невозможно.';

  if (!values.lastCheck) errors.lastCheck = 'Укажите дату последней проверки.';
  else if (!isIsoDateInPastOrToday(values.lastCheck)) errors.lastCheck = 'Дата не может быть в будущем.';

  return errors;
}

/** Валидация формы обратной связи. */
export function validateFeedback(values) {
  const errors = {};
  const name = values.name.trim();
  if (!name) errors.name = 'Представьтесь, пожалуйста.';
  else if (name.length < 2 || name.length > 50) errors.name = 'Имя должно содержать от 2 до 50 символов.';

  if (!values.email.trim()) errors.email = 'Укажите email для ответа.';
  else if (!isEmail(values.email)) errors.email = 'Проверьте формат email, например name@example.com.';

  if (!values.topic) errors.topic = 'Выберите тему обращения.';

  const message = values.message.trim();
  if (!message) errors.message = 'Опишите вопрос или проблему.';
  else if (message.length < 10) errors.message = `Слишком короткое сообщение: ${message.length} из 10 символов минимум.`;
  else if (message.length > 1000) errors.message = 'Сообщение не должно превышать 1000 символов.';

  if (values.file) {
    const allowed = ['image/png', 'image/jpeg', 'image/webp', 'application/pdf'];
    if (!allowed.includes(values.file.type)) errors.file = 'Допустимы PNG, JPG, WEBP или PDF.';
    else if (values.file.size > 5 * 1024 * 1024) errors.file = 'Файл больше 5 МБ.';
  }

  if (!values.consent) errors.consent = 'Нужно согласие на обработку данных.';
  return errors;
}

/** Валидация формы настроек. */
export function validateSettings(values) {
  const errors = {};
  if (!values.serverUrl.trim()) errors.serverUrl = 'Укажите адрес локального сервера.';
  else if (!isHttpUrl(values.serverUrl)) errors.serverUrl = 'Адрес должен начинаться с http:// или https://.';

  const interval = Number(values.refreshInterval);
  if (values.refreshInterval === '' || Number.isNaN(interval)) errors.refreshInterval = 'Укажите интервал обновления.';
  else if (!Number.isFinite(interval) || interval < 1 || interval > 60) errors.refreshInterval = 'Интервал — от 1 до 60 секунд.';
  else if (!Number.isInteger(interval)) errors.refreshInterval = 'Интервал указывается целым числом секунд.';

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
