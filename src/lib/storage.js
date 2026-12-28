export const STORAGE_KEYS = {
  settings: 'adbx.settings',
  devices: 'adbx.devices',
  fs: 'adbx.demoFs',
  transfers: 'adbx.transfers',
};

export function readStorage(key, fallback) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return fallback;
    const raw = window.localStorage.getItem(key);
    if (raw == null) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function writeStorage(key, value) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function removeStorage(key) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.removeItem(key);
  } catch {
    /* хранилище недоступно — молча игнорируем */
  }
}

/** Приблизительный объём данных приложения в localStorage (в байтах). */
export function storageUsage() {
  let bytes = 0;
  try {
    for (const key of Object.values(STORAGE_KEYS)) {
      const raw = window.localStorage.getItem(key);
      if (raw) bytes += (raw.length + key.length) * 2;
    }
  } catch {
    return 0;
  }
  return bytes;
}
