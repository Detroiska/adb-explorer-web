import { useCallback, useState } from 'react';
import { readStorage, removeStorage, writeStorage } from '../lib/storage.js';

/**
 * useState с автоматической синхронизацией в localStorage.
 * При повреждённых данных в хранилище возвращается initialValue.
 */
export function useLocalStorage(key, initialValue, validate) {
  const readInitial = useCallback(() => {
    const stored = readStorage(key, undefined);
    if (stored === undefined || (validate && !validate(stored))) {
      return typeof initialValue === 'function' ? initialValue() : initialValue;
    }
    return stored;
  }, [key, initialValue, validate]);

  const [value, setValue] = useState(() => {
    const stored = readStorage(key, undefined);
    if (stored !== undefined && (!validate || validate(stored))) return stored;
    const initial = typeof initialValue === 'function' ? initialValue() : initialValue;
    writeStorage(key, initial);
    return initial;
  });

  const set = useCallback(
    (updater) => {
      setValue((prev) => {
        const base = validate && !validate(prev) ? readInitial() : prev;
        const next = typeof updater === 'function' ? updater(base) : updater;
        writeStorage(key, next);
        return next;
      });
    },
    [key, validate, readInitial],
  );

  const reset = useCallback(() => {
    removeStorage(key);
    setValue(typeof initialValue === 'function' ? initialValue() : initialValue);
  }, [key, initialValue]);

  return [value, set, reset];
}
