import { uid } from './format.js';

/** Глубокое копирование простых JSON-данных. */
export function clone(value) {
  if (typeof structuredClone === 'function') return structuredClone(value);
  return JSON.parse(JSON.stringify(value));
}

export function folder(name, mtime, children = []) {
  return { type: 'folder', name, mtime, children };
}

/** Узел файловой системы по пути (массиву имён папок). */
export function getNode(root, path = []) {
  let node = root;
  for (const part of path) {
    if (!node || node.type !== 'folder') return null;
    node = node.children.find((child) => child.name === part);
  }
  return node || null;
}

export function getEntries(root, path = []) {
  const node = getNode(root, path);
  return node && node.type === 'folder' ? node.children : [];
}

/** Суммарный размер файла или папки (рекурсивно). */
export function entrySize(node) {
  if (!node) return 0;
  if (node.type === 'file') return Number(node.size) || 0;
  return (node.children || []).reduce((sum, child) => sum + entrySize(child), 0);
}

export function countEntries(node) {
  if (!node || node.type !== 'folder') return 0;
  return (node.children || []).length;
}

/** Сортировка: сначала папки, затем по выбранному полю, в конце — по имени. */
export function sortEntries(entries, key = 'name', dir = 1) {
  const byName = (a, b) => a.name.localeCompare(b.name, 'ru', { numeric: true, sensitivity: 'base' });
  return [...entries].sort((a, b) => {
    if (a.type !== b.type) return a.type === 'folder' ? -1 : 1;
    let diff = 0;
    if (key === 'name') diff = byName(a, b);
    else if (key === 'size') diff = entrySize(a) - entrySize(b);
    else if (key === 'mtime') diff = (a.mtime || 0) - (b.mtime || 0);
    return diff * dir || byName(a, b);
  });
}

export function uniqueName(name, existingNames = [], isFolder = false) {
  const existing = new Set(existingNames);
  if (!existing.has(name)) return name;

  let base = name;
  let ext = '';
  if (!isFolder) {
    const dot = name.lastIndexOf('.');
    if (dot > 0) {
      base = name.slice(0, dot);
      ext = name.slice(dot);
    }
  }

  for (let i = 1; i < 1000; i += 1) {
    const candidate = `${base} (${i})${ext}`;
    if (!existing.has(candidate)) return candidate;
  }
  return `${base}-${uid('copy')}${ext}`;
}

/** Добавляет элемент в папку по пути. Мутирует переданный корень (вызывать на clone). */
export function addEntry(root, path, entry) {
  const dir = getNode(root, path);
  if (!dir || dir.type !== 'folder') return false;
  dir.children.push(entry);
  dir.mtime = Date.now();
  return true;
}

/** Возвращает корень нужной стороны, создавая хранилище телефона при необходимости. Мутирует fsTree. */
export function ensureRoot(fsTree, side, deviceId) {
  if (side === 'local') return fsTree.local.root;
  if (!fsTree.phones[deviceId]) fsTree.phones[deviceId] = { root: folder('', Date.now(), []) };
  if (!fsTree.phones[deviceId].root) fsTree.phones[deviceId].root = folder('', Date.now(), []);
  return fsTree.phones[deviceId].root;
}

/** Проверка структуры демо-ФС, восстановленной из localStorage. */
export function isValidFs(value) {
  if (!value || typeof value !== 'object') return false;
  if (!value.local || !value.local.root || value.local.root.type !== 'folder') return false;
  if (!Array.isArray(value.local.root.children)) return false;
  if (!value.phones || typeof value.phones !== 'object') return false;
  return true;
}

/**
 * Строит путь к папке по клику на сегмент «хлебных крошек».
 * Возвращает массив имён от корня.
 */
export function pathTo(root, entryPath, index) {
  return entryPath.slice(0, index + 1);
}
