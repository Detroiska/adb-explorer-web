import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import FilePane from '../components/explorer/FilePane.jsx';
import TransferPanel from '../components/explorer/TransferPanel.jsx';
import PreviewModal from '../components/explorer/PreviewModal.jsx';
import CreateFolderModal from '../components/explorer/CreateFolderModal.jsx';
import { useLocalStorage } from '../hooks/useLocalStorage.js';
import { useToast } from '../context/ToastContext.jsx';
import { useSettings } from '../context/SettingsContext.jsx';
import { STORAGE_KEYS } from '../lib/storage.js';
import { createInitialFs, createInitialDevices, kindOf } from '../data/demo.js';
import {
  clone,
  folder,
  getNode,
  entrySize,
  sortEntries,
  uniqueName,
  isValidFs,
  ensureRoot,
} from '../lib/fs.js';
import { uid, cx, countLabel } from '../lib/format.js';

const DEFAULT_SORTS = {
  local: { key: 'name', dir: 1 },
  phone: { key: 'name', dir: 1 },
};

export default function ExplorerPage() {
  const { toast } = useToast();
  const { settings } = useSettings();
  const { showHidden } = settings;

  const [rawDevices] = useLocalStorage(STORAGE_KEYS.devices, createInitialDevices, Array.isArray);
  const devices = useMemo(
    () => (Array.isArray(rawDevices) ? rawDevices.filter((item) => item && typeof item === 'object' && item.id) : []),
    [rawDevices],
  );

  const [fs, setFs] = useLocalStorage(STORAGE_KEYS.fs, createInitialFs, isValidFs);

  const [deviceId, setDeviceId] = useState(() => devices[0]?.id || null);
  const [paths, setPaths] = useState({ local: [], phone: [] });
  const [sorts, setSorts] = useState(DEFAULT_SORTS);
  const [selected, setSelected] = useState({ local: new Set(), phone: new Set() });
  const [transfers, setTransfers] = useState([]);
  const [, setHistory] = useLocalStorage(STORAGE_KEYS.transfers, [], Array.isArray);
  const [preview, setPreview] = useState(null);
  const [folderModalOpen, setFolderModalOpen] = useState(false);
  const [resetConfirm, setResetConfirm] = useState(false);
  const [activeSide, setActiveSide] = useState('local');
  const [dragOver, setDragOver] = useState(null);
  const [refreshing, setRefreshing] = useState({ local: false, phone: false });

  const fileInputRef = useRef(null);
  const uploadTargetRef = useRef(null);
  const dragSourceRef = useRef(null);

  const device = devices.find((item) => item.id === deviceId) || null;

  // Следим, чтобы выбранное устройство всегда существовало в списке.
  useEffect(() => {
    if (!devices.length) {
      if (deviceId !== null) setDeviceId(null);
      return;
    }
    if (!deviceId || !devices.some((item) => item.id === deviceId)) {
      setDeviceId(devices[0].id);
    }
  }, [devices, deviceId]);

  // При смене устройства возвращаемся в корень телефона.
  useEffect(() => {
    setPaths((prev) => (prev.phone.length ? { ...prev, phone: [] } : prev));
    setSelected((prev) => (prev.phone.size ? { ...prev, phone: new Set() } : prev));
    setPreview(null);
  }, [deviceId]);

  const localRoot = fs.local.root;
  const phoneRoot = deviceId && fs.phones[deviceId] ? fs.phones[deviceId].root : null;
  const rootFor = (side) => (side === 'local' ? localRoot : phoneRoot);

  const rawChildren = (side) => {
    const dir = getNode(rootFor(side), paths[side]);
    return dir && dir.type === 'folder' ? dir.children : [];
  };

  const visibleEntriesFor = (side) => {
    const entries = rawChildren(side).filter((entry) => showHidden || !String(entry.name).startsWith('.'));
    return sortEntries(entries, sorts[side].key, sorts[side].dir);
  };

  const localEntries = visibleEntriesFor('local');
  const phoneEntries = visibleEntriesFor('phone');

  const phoneTitle = device ? device.model : 'Телефон';
  const sideLabel = (side) => (side === 'local' ? 'Компьютер' : phoneTitle);

  // ---------- Навигация ----------
  const navigateSide = (side, nextPath) => {
    setPaths((prev) => ({ ...prev, [side]: nextPath }));
    setSelected((prev) => ({ ...prev, [side]: new Set() }));
  };

  const goUp = (side) => {
    if (paths[side].length) navigateSide(side, paths[side].slice(0, -1));
  };

  const handleOpen = (side, entry) => {
    if (entry.type === 'folder') {
      navigateSide(side, [...paths[side], entry.name]);
    } else {
      setPreview({ side, entry });
    }
  };

  const buildCrumbs = (side) => {
    const rootLabel = side === 'local' ? 'Этот компьютер' : phoneTitle;
    return [
      { label: rootLabel, path: [] },
      ...paths[side].map((name, index) => ({
        label: name,
        path: paths[side].slice(0, index + 1),
      })),
    ];
  };

  const handleSort = (side, key) => {
    setSorts((prev) => {
      const current = prev[side];
      return {
        ...prev,
        [side]: current.key === key ? { key, dir: -current.dir } : { key, dir: 1 },
      };
    });
  };

  const handleRefresh = (side) => {
    setRefreshing((prev) => ({ ...prev, [side]: true }));
    window.setTimeout(() => setRefreshing((prev) => ({ ...prev, [side]: false })), 550);
  };

  // ---------- Выбор ----------
  const toggleSelect = (side, name) => {
    setSelected((prev) => {
      const next = new Set(prev[side]);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return { ...prev, [side]: next };
    });
  };

  const selectRow = (side, name, additive) => {
    setSelected((prev) => {
      const next = new Set(prev[side]);
      if (additive) {
        if (next.has(name)) next.delete(name);
        else next.add(name);
      } else {
        next.clear();
        next.add(name);
      }
      return { ...prev, [side]: next };
    });
  };

  const clearSelection = (side) => {
    setSelected((prev) => ({ ...prev, [side]: new Set() }));
  };

  // ---------- Копирование и загрузка ----------
  const startCopy = (fromSide, toSide, namesInput) => {
    const names = namesInput || [...selected[fromSide]];
    if (!names.length) {
      toast('Сначала выберите файлы или папки', 'info');
      return;
    }
    if (toSide === 'phone' && !deviceId) {
      toast('Нет доступного устройства. Добавьте устройство в разделе «Устройства».', 'error');
      return;
    }
    const sourceDir = getNode(rootFor(fromSide), paths[fromSide]);
    if (!sourceDir || sourceDir.type !== 'folder') return;

    const entries = names
      .map((name) => sourceDir.children.find((child) => child.name === name))
      .filter(Boolean);
    if (!entries.length) return;

    const base = {
      action: 'copy',
      sourceSide: fromSide,
      destSide: toSide,
      destDeviceId: toSide === 'phone' ? deviceId : null,
      destPath: [...paths[toSide]],
      fromLabel: sideLabel(fromSide),
      toLabel: sideLabel(toSide),
    };

    const batch = entries.map((entry) => ({
      ...base,
      id: uid('tr'),
      name: entry.name,
      node: clone(entry),
      total: Math.max(entrySize(entry), 1),
      transferred: 0,
      status: 'running',
      applied: false,
    }));

    setTransfers((prev) => [...prev, ...batch]);
    clearSelection(fromSide);
  };

  const queueUpload = (side, fileList) => {
    const files = [...(fileList || [])];
    if (!files.length) return;
    if (side === 'phone' && !deviceId) {
      toast('Нет доступного устройства', 'error');
      return;
    }
    const batch = files.map((file) => {
      const name = file.name || 'файл';
      return {
        id: uid('tr'),
        name,
        action: 'upload',
        sourceSide: null,
        destSide: side,
        destDeviceId: side === 'phone' ? deviceId : null,
        destPath: [...paths[side]],
        node: { type: 'file', name, kind: kindOf(name), size: file.size || 0, mtime: Date.now() },
        total: Math.max(file.size || 0, 1),
        transferred: 0,
        status: 'running',
        applied: false,
        fromLabel: 'Загрузка с ПК',
        toLabel: sideLabel(side),
      };
    });
    setTransfers((prev) => [...prev, ...batch]);
  };

  const triggerUpload = (side) => {
    if (side === 'phone' && !deviceId) {
      toast('Нет доступного устройства. Добавьте устройство в разделе «Устройства».', 'error');
      return;
    }
    uploadTargetRef.current = side;
    const input = fileInputRef.current;
    if (input) {
      input.value = '';
      input.click();
    }
  };

  const handleFileInput = (event) => {
    const side = uploadTargetRef.current;
    queueUpload(side, event.target.files);
    event.target.value = '';
  };

  // ---------- Drag & drop ----------
  const handleRowDragStart = (side, event, entry) => {
    const selectedHere = rawChildren(side)
      .filter((child) => selected[side].has(child.name))
      .map((child) => child.name);
    const names = selected[side].has(entry.name) && selectedHere.length ? selectedHere : [entry.name];
    if (!selected[side].has(entry.name)) {
      setSelected((prev) => ({ ...prev, [side]: new Set([entry.name]) }));
    }
    event.dataTransfer.setData('application/x-adbx-files', JSON.stringify({ side, names }));
    event.dataTransfer.effectAllowed = 'copy';
    dragSourceRef.current = side;
  };

  const handleDragEnd = () => {
    dragSourceRef.current = null;
    setDragOver(null);
  };

  const makeDropHandlers = (side) => ({
    onDragOver: (event) => {
      const types = [...(event.dataTransfer?.types || [])];
      const isInternal = types.includes('application/x-adbx-files');
      const isFiles = types.includes('Files');
      const source = dragSourceRef.current;
      if (isFiles || (isInternal && source && source !== side)) {
        event.preventDefault();
        event.dataTransfer.dropEffect = 'copy';
        if (dragOver !== side) setDragOver(side);
      }
    },
    onDragLeave: (event) => {
      if (!event.currentTarget.contains(event.relatedTarget)) {
        setDragOver((prev) => (prev === side ? null : prev));
      }
    },
    onDrop: (event) => {
      event.preventDefault();
      setDragOver(null);
      dragSourceRef.current = null;
      const raw = event.dataTransfer.getData('application/x-adbx-files');
      if (raw) {
        try {
          const data = JSON.parse(raw);
          if (data && data.side && data.side !== side && Array.isArray(data.names)) {
            startCopy(data.side, side, data.names);
          }
        } catch {
          /* некорректные данные перетаскивания игнорируем */
        }
        return;
      }
      if (event.dataTransfer.files && event.dataTransfer.files.length) {
        queueUpload(side, event.dataTransfer.files);
      }
    },
  });

  // ---------- Симуляция прогресса передач ----------
  useEffect(() => {
    const timer = window.setInterval(() => {
      setTransfers((prev) => {
        let changed = false;
        const next = prev.map((item) => {
          if (item.status !== 'running') return item;
          changed = true;
          const step = Math.max(item.total * 0.09, 24 * 1024) * (0.55 + Math.random() * 0.9);
          const transferred = Math.min(item.total, item.transferred + step);
          if (transferred >= item.total) {
            return { ...item, transferred: item.total, status: 'done' };
          }
          return { ...item, transferred };
        });
        return changed ? next : prev;
      });
    }, 200);
    return () => window.clearInterval(timer);
  }, []);

  // Завершённые передачи добавляем в файловую систему (один раз — флаг applied).
  useEffect(() => {
    const finished = transfers.filter((item) => item.status === 'done' && !item.applied);
    if (!finished.length) return;

    setFs((prev) => {
      const next = clone(isValidFs(prev) ? prev : createInitialFs());
      for (const item of finished) {
        const root = ensureRoot(next, item.destSide, item.destDeviceId);
        const dir = getNode(root, item.destPath);
        if (!dir || dir.type !== 'folder') continue;
        const finalName = uniqueName(
          item.node.name,
          dir.children.map((child) => child.name),
          item.node.type === 'folder',
        );
        dir.children.push({ ...item.node, name: finalName, mtime: Date.now() });
        dir.mtime = Date.now();
      }
      return next;
    });

    setTransfers((prev) =>
      prev.map((item) =>
        finished.some((done) => done.id === item.id) ? { ...item, applied: true } : item,
      ),
    );

    setHistory((prev) => {
      const records = finished.map((item) => ({
        id: item.id,
        name: item.name,
        action: item.action,
        fromLabel: item.fromLabel,
        toLabel: item.toLabel,
        total: item.total,
        status: 'done',
        finishedAt: Date.now(),
      }));
      const previous = Array.isArray(prev) ? prev : [];
      return [...records, ...previous].slice(0, 30);
    });

    if (finished.length === 1) {
      const item = finished[0];
      toast(
        item.action === 'upload'
          ? `Файл «${item.name}» загружен`
          : `«${item.name}» — копирование завершено`,
        'success',
      );
    } else {
      toast(`Завершено операций: ${finished.length}`, 'success');
    }
  }, [transfers, setFs, setHistory, toast]);

  const cancelTransfer = (id) => {
    const target = transfers.find((item) => item.id === id && item.status === 'running');
    setTransfers((prev) =>
      prev.map((item) => (item.id === id && item.status === 'running' ? { ...item, status: 'canceled' } : item)),
    );
    if (target) {
      setHistory((prev) => {
        const record = {
          id: target.id,
          name: target.name,
          action: target.action,
          fromLabel: target.fromLabel,
          toLabel: target.toLabel,
          total: target.total,
          transferred: Math.round(target.transferred),
          status: 'canceled',
          finishedAt: Date.now(),
        };
        return [record, ...(Array.isArray(prev) ? prev : [])].slice(0, 30);
      });
    }
  };

  const clearFinished = () => {
    setTransfers((prev) => prev.filter((item) => item.status === 'running'));
  };

  // ---------- Создание папки ----------
  const handleCreateFolder = (name, side) => {
    if (side === 'phone' && !deviceId) {
      toast('Нет доступного устройства', 'error');
      return;
    }
    setFs((prev) => {
      const next = clone(isValidFs(prev) ? prev : createInitialFs());
      const root = ensureRoot(next, side, side === 'phone' ? deviceId : null);
      const dir = getNode(root, paths[side]);
      if (!dir || dir.type !== 'folder') return prev;
      dir.children.push(folder(name, Date.now(), []));
      dir.mtime = Date.now();
      return next;
    });
    setFolderModalOpen(false);
    toast(`Папка «${name}» создана`, 'success');
  };

  const folderSides = [
    {
      id: 'local',
      label: `Компьютер — ${paths.local.length ? paths.local.join(' / ') : 'корень'}`,
      existingNames: rawChildren('local').map((child) => child.name),
      disabled: false,
    },
    {
      id: 'phone',
      label: device
        ? `${device.model} — ${paths.phone.length ? paths.phone.join(' / ') : 'корень'}`
        : 'Телефон недоступен',
      existingNames: rawChildren('phone').map((child) => child.name),
      disabled: !deviceId,
    },
  ];

  const folderDefaultSide = activeSide === 'phone' && deviceId ? 'phone' : 'local';

  // ---------- Сброс ----------
  const resetDemo = () => {
    setFs(createInitialFs());
    setTransfers([]);
    setHistory([]);
    setPaths({ local: [], phone: [] });
    setSelected({ local: new Set(), phone: new Set() });
    setSorts(DEFAULT_SORTS);
    setPreview(null);
    setResetConfirm(false);
    toast('Демо-данные восстановлены', 'success');
  };

  const phoneEmptyMessage = !deviceId
    ? 'Устройство не выбрано. Добавьте его в разделе «Устройства».'
    : 'Папка пуста';

  return (
    <div className="page explorer-page">
      <div className="container">
        <header className="page-head">
          <div className="page-head__main">
            <h1>Проводник</h1>
            <p className="page-head__lead">Копируйте файлы между компьютером и телефоном.</p>
          </div>
          <div className="page-head__aside">
            <span className="badge badge--accent">
              <span className="status-dot status-dot--pulse" />
              Демо-режим
            </span>
          </div>
        </header>

        <div className="notice notice--slim">
          <Icon name="info" size={16} />
          <p>
            Демо-режим: операции имитируются, данные хранятся в <code>localStorage</code>.{' '}
            <Link to="/docs">Подробнее</Link>
          </p>
        </div>

        <div className="explorer-bar card">
          <div className="explorer-bar__device">
            <span className="device-avatar">
              <Icon name="smartphone" size={21} />
            </span>
            <div className="explorer-bar__field">
              <label htmlFor="explorer-device" className="explorer-bar__label">
                Устройство
              </label>
              <select
                id="explorer-device"
                className="select select--sm"
                value={deviceId || ''}
                onChange={(event) => setDeviceId(event.target.value || null)}
                disabled={!devices.length}
              >
                {!devices.length && <option value="">Нет устройств</option>}
                {devices.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.model} · {item.serial}
                  </option>
                ))}
              </select>
            </div>
            <span className={cx('device-status', deviceId ? 'is-online' : 'is-offline')}>
              <span className="status-dot" />
              {deviceId ? 'Демо-подключение' : 'Не подключено'}
            </span>
          </div>
          <div className="explorer-bar__actions">
            <button
              type="button"
              className="btn btn--sm btn--secondary"
              onClick={() => setFolderModalOpen(true)}
            >
              <Icon name="folderPlus" size={16} />
              Новая папка
            </button>
            <button type="button" className="btn btn--sm btn--ghost" onClick={() => setResetConfirm(true)}>
              <Icon name="reset" size={15} />
              Сбросить демо
            </button>
          </div>
        </div>

        {!deviceId && (
          <div className="notice notice--warn">
            <Icon name="alert" size={18} />
            <p>
              Нет устройств. <Link to="/devices">Добавьте устройство</Link> или восстановите демо-набор в{' '}
              <Link to="/settings">настройках</Link>.
            </p>
          </div>
        )}

        <div className="explorer-grid">
          <div
            className="explorer-slot"
            onPointerDownCapture={() => setActiveSide('local')}
            onFocusCapture={() => setActiveSide('local')}
          >
            <FilePane
              side="local"
              title="Компьютер"
              subtitle="Локальные файлы · демо"
              icon="monitor"
              entries={localEntries}
              crumbs={buildCrumbs('local')}
              sort={sorts.local}
              selected={selected.local}
              onSort={(key) => handleSort('local', key)}
              onOpen={(entry) => handleOpen('local', entry)}
              onToggleSelect={(name) => toggleSelect('local', name)}
              onSelectRow={(name, additive) => selectRow('local', name, additive)}
              onClearSelection={() => clearSelection('local')}
              onNavigate={(path) => navigateSide('local', path)}
              onUp={() => goUp('local')}
              onRefresh={() => handleRefresh('local')}
              onUpload={() => triggerUpload('local')}
              onCopySelected={(names) => startCopy('local', 'phone', names)}
              copyLabel="Скопировать на телефон"
              canUp={paths.local.length > 0}
              refreshing={refreshing.local}
              dragOver={dragOver === 'local'}
              onRowDragStart={(event, entry) => handleRowDragStart('local', event, entry)}
              onDragEnd={handleDragEnd}
              emptyMessage="Папка пуста"
              {...makeDropHandlers('local')}
            />
          </div>

          <div
            className="explorer-slot"
            onPointerDownCapture={() => setActiveSide('phone')}
            onFocusCapture={() => setActiveSide('phone')}
          >
            <FilePane
              side="phone"
              title={phoneTitle}
              subtitle={device ? `Android ${device.android} · ${device.connection === 'wifi' ? 'Wi-Fi' : 'USB'} · демо` : 'Устройство не выбрано'}
              icon="smartphone"
              entries={phoneEntries}
              crumbs={buildCrumbs('phone')}
              sort={sorts.phone}
              selected={selected.phone}
              onSort={(key) => handleSort('phone', key)}
              onOpen={(entry) => handleOpen('phone', entry)}
              onToggleSelect={(name) => toggleSelect('phone', name)}
              onSelectRow={(name, additive) => selectRow('phone', name, additive)}
              onClearSelection={() => clearSelection('phone')}
              onNavigate={(path) => navigateSide('phone', path)}
              onUp={() => goUp('phone')}
              onRefresh={() => handleRefresh('phone')}
              onUpload={() => triggerUpload('phone')}
              onCopySelected={(names) => startCopy('phone', 'local', names)}
              copyLabel="Скопировать на компьютер"
              canUp={paths.phone.length > 0}
              refreshing={refreshing.phone}
              dragOver={dragOver === 'phone'}
              onRowDragStart={(event, entry) => handleRowDragStart('phone', event, entry)}
              onDragEnd={handleDragEnd}
              emptyMessage={phoneEmptyMessage}
              {...makeDropHandlers('phone')}
            />
          </div>
        </div>

        <div className="explorer-summary" aria-live="polite">
          <span>
            <Icon name="monitor" size={15} /> Компьютер: {localEntries.length ? countLabel(localEntries.length, ['элемент', 'элемента', 'элементов']) : 'пусто'}
          </span>
          <span>
            <Icon name="smartphone" size={15} /> {phoneTitle}: {phoneEntries.length ? countLabel(phoneEntries.length, ['элемент', 'элемента', 'элементов']) : 'пусто'}
          </span>
          {transfers.some((item) => item.status === 'running') && (
            <span className="explorer-summary__active">
              <Icon name="zap" size={15} /> Активных передач: {transfers.filter((item) => item.status === 'running').length}
            </span>
          )}
        </div>

        <TransferPanel transfers={transfers} onCancel={cancelTransfer} onClearFinished={clearFinished} />

        <p className="explorer-hint">
          Двойной клик — открыть папку или предпросмотр · Ctrl / Cmd + клик — выбрать несколько ·
          перетаскивание — копировать между панелями
        </p>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        multiple
        hidden
        onChange={handleFileInput}
        aria-hidden="true"
        tabIndex={-1}
      />

      <PreviewModal preview={preview} onClose={() => setPreview(null)} />

      <CreateFolderModal
        open={folderModalOpen}
        onClose={() => setFolderModalOpen(false)}
        defaultSide={folderDefaultSide}
        sides={folderSides}
        onCreate={handleCreateFolder}
      />

      <ConfirmDialog
        open={resetConfirm}
        title="Сбросить демо-данные?"
        text="Все созданные папки, скопированные и загруженные файлы будут удалены. Демо-файловая система вернётся к исходному состоянию."
        confirmLabel="Сбросить"
        danger
        onConfirm={resetDemo}
        onCancel={() => setResetConfirm(false)}
      />
    </div>
  );
}
