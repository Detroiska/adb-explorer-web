import { folder } from '../lib/fs.js';

const dt = (iso) => new Date(iso).getTime();

function file(name, kind, size, iso, extra = {}) {
  return { type: 'file', name, kind, size, mtime: dt(iso), ...extra };
}

function textFile(name, iso, content, extra = {}) {
  return {
    type: 'file',
    name,
    kind: 'text',
    size: new TextEncoder().encode(content).length,
    mtime: dt(iso),
    content,
    ...extra,
  };
}

export const ANDROID_VERSIONS = ['11', '12', '13', '14', '15', '16'];

export const DEMO_DEVICES = [
  {
    id: 'dev-pixel-8-pro',
    model: 'Google Pixel 8 Pro',
    serial: '38211FDH3004AB',
    android: '15',
    storage: 128,
    connection: 'usb',
    usbDebugging: true,
    lastCheck: '2026-12-27',
    createdAt: dt('2026-12-01T10:00:00'),
    demo: true,
  },
  {
    id: 'dev-xiaomi-13t',
    model: 'Xiaomi 13T',
    serial: 'XJ7K9LMN2Q',
    android: '14',
    storage: 256,
    connection: 'wifi',
    usbDebugging: true,
    lastCheck: '2026-12-26',
    createdAt: dt('2026-12-03T12:30:00'),
    demo: true,
  },
];

export function createInitialDevices() {
  return DEMO_DEVICES.map((device) => ({ ...device }));
}

const README_TEXT = `ADB Explorer
============

Веб-интерфейс для просмотра и передачи файлов между компьютером
и Android-устройством через ADB.

Запуск локального сервера:
  node server.js

Запуск клиентской части (демо-режим):
  cd frontend
  npm install
  npm run dev

Маршруты приложения:
  /            — главная
  /explorer    — проводник (демо)
  /devices     — устройства
  /docs        — документация
  /support     — поддержка
  /settings    — настройки
`;

const NOTES_TEXT = `Заметки по проекту
------------------
1. Демо-режим хранит файлы в localStorage браузера.
2. Копирование между панелями имитирует передачу по ADB.
3. Реальный режим работает через локальный Node.js-сервер.
4. Перед релизом проверить адаптивность на 390, 768 и 1440 px.
`;

const IDEAS_TEXT = `Идеи для развития ADB Explorer
==============================
- История операций с фильтром по типу.
- Пакетное переименование файлов.
- Подключение по Wi-Fi (adb connect).
- Тёмная и светлая темы.
- Горячие клавиши: Delete, F2, Ctrl+A.
`;

const LIST_TEXT = `Список дел на неделю
[ ] Собрать отчёт по контрольной точке
[ ] Проверить сборку frontend: npm run build
[ ] Загрузить архив в elearn.urfu.ru
[x] Подготовить техническое задание
[x] Продумать структуру маршрутов
`;

const ENV_TEXT = `PORT=8787
NO_OPEN=1
ADB_PATH=/usr/bin/adb
`;

const PHONE_NOTES_TEXT = `Заметки (телефон)
-----------------
- Купить кофе в зёрнах
- Позвонить в сервис по поводу чехла
- Скачать обновление приложения
`;

const PHONE_BOOKS_TEXT = `Список книг
===========
1. Чистая архитектура — Роберт Мартин
2. Грокаем алгоритмы — Адитья Бхаргава
3. Проектирование веб-API — Арно Лоре
`;

const PHONE_README_TEXT = `Файлы устройства
Демо-режим ADB Explorer.

Папки DCIM, Download и Documents имитируют
содержимое /sdcard на подключённом телефоне.
`;

const XIAOMI_NOTES_TEXT = `Список задач
- Обновить прошивку
- Сделать бэкап фото
- Освободить место в Download
`;

function makeLocalRoot() {
  return folder('', dt('2026-12-27T18:45:00'), [
    folder('Документы', dt('2026-12-26T18:40:00'), [
      file('резюме_2026.pdf', 'pdf', 312_400, '2026-12-18T11:20:00'),
      textFile('заметки_по_проекту.txt', '2026-12-26T18:40:00', NOTES_TEXT),
      textFile('план_выступления.md', '2026-12-24T09:10:00', '# План выступления\n\n1. Проблема\n2. Решение\n3. Демонстрация\n4. Итоги\n'),
    ]),
    folder('Загрузки', dt('2026-12-27T11:05:00'), [
      file('прошивка_android.zip', 'archive', 148_000_000, '2026-12-15T21:15:00'),
      file('инструкция_ADB.pdf', 'pdf', 890_000, '2026-12-10T13:00:00'),
      file('обои_абстракция.png', 'image', 1_200_000, '2026-12-27T11:05:00', {
        asset: 'demo/photo-abstract.svg',
      }),
    ]),
    folder('Фото', dt('2026-12-21T09:15:00'), [
      file('горы_осень.jpg', 'image', 2_400_000, '2026-10-12T16:40:00', { asset: 'demo/photo-mountains.svg' }),
      file('ночной_город.jpg', 'image', 3_100_000, '2026-11-03T22:05:00', { asset: 'demo/photo-city.svg' }),
      file('абстракция.png', 'image', 1_650_000, '2026-12-05T14:25:00', { asset: 'demo/photo-abstract.svg' }),
      file('пустыня.jpg', 'image', 2_050_000, '2026-09-28T08:50:00', { asset: 'demo/photo-desert.svg' }),
    ]),
    folder('Проекты', dt('2026-12-25T20:10:00'), [
      folder('adb-explorer', dt('2026-12-27T13:30:00'), [
        textFile('README.md', '2026-12-27T13:30:00', README_TEXT),
        textFile('package.json', '2026-12-20T10:00:00', '{\n  "name": "adb-explorer",\n  "version": "2.0.0",\n  "private": true\n}\n'),
        textFile('config.json', '2026-12-20T10:00:00', '{\n  "host": "127.0.0.1",\n  "port": 8787,\n  "phoneRoot": "/sdcard"\n}\n'),
      ]),
      textFile('идеи.txt', '2026-12-25T20:10:00', IDEAS_TEXT),
    ]),
    textFile('список_дел.txt', '2026-12-27T09:00:00', LIST_TEXT),
    textFile('.env', '2026-12-19T18:15:00', ENV_TEXT),
  ]);
}

function makePixelRoot() {
  return folder('', dt('2026-12-27T19:20:00'), [
    folder('DCIM', dt('2026-12-22T17:45:00'), [
      folder('Camera', dt('2026-12-22T17:45:00'), [
        file('IMG_20261201_горы.jpg', 'image', 2_800_000, '2026-12-01T12:30:00', { asset: 'demo/photo-mountains.svg' }),
        file('IMG_20261214_город.jpg', 'image', 3_400_000, '2026-12-14T21:10:00', { asset: 'demo/photo-city.svg' }),
        file('VID_20261220_прогулка.mp4', 'video', 84_000_000, '2026-12-20T15:05:00'),
        file('IMG_20261222_пустыня.jpg', 'image', 2_100_000, '2026-12-22T17:45:00', { asset: 'demo/photo-desert.svg' }),
      ]),
      folder('Screenshots', dt('2026-12-27T10:15:00'), [
        file('Screenshot_20261227_проводник.png', 'image', 640_000, '2026-12-27T10:15:00', {
          asset: 'demo/photo-abstract.svg',
        }),
      ]),
    ]),
    folder('Download', dt('2026-12-23T20:00:00'), [
      file('инструкция.pdf', 'pdf', 1_200_000, '2026-12-18T18:20:00'),
      file('фото_архив.zip', 'archive', 38_000_000, '2026-12-23T20:00:00'),
      file('трек_для_рингтона.mp3', 'audio', 3_800_000, '2026-12-11T12:00:00'),
    ]),
    folder('Music', dt('2026-12-17T08:30:00'), [
      file('lofi_beat.mp3', 'audio', 5_200_000, '2026-12-02T09:00:00'),
      file('voice_note.m4a', 'audio', 420_000, '2026-12-17T08:30:00'),
    ]),
    folder('Documents', dt('2026-12-19T13:05:00'), [
      textFile('заметки.txt', '2026-12-19T13:05:00', PHONE_NOTES_TEXT),
      textFile('список_книг.txt', '2026-12-08T21:40:00', PHONE_BOOKS_TEXT),
      file('отчёт_по_лабе.docx', 'file', 48_200, '2026-12-21T16:15:00'),
    ]),
    folder('Pictures', dt('2026-12-05T14:25:00'), [
      file('абстракция_обои.png', 'image', 1_800_000, '2026-12-05T14:25:00', { asset: 'demo/photo-abstract.svg' }),
    ]),
    folder('Android', dt('2026-12-24T11:55:00'), [
      folder('data', dt('2026-12-24T11:55:00'), [
        folder('com.example.app', dt('2026-12-24T11:55:00'), [
          file('cache.bin', 'file', 12_000, '2026-12-24T11:55:00'),
          file('settings.json', 'text', 256, '2026-12-24T11:55:00', { content: '{\n  "theme": "dark",\n  "sync": true\n}\n' }),
        ]),
      ]),
    ]),
    textFile('README.txt', '2026-12-01T10:00:00', PHONE_README_TEXT),
  ]);
}

function makeXiaomiRoot() {
  return folder('', dt('2026-12-26T15:30:00'), [
    folder('DCIM', dt('2026-12-26T15:30:00'), [
      folder('Camera', dt('2026-12-26T15:30:00'), [
        file('IMG_001.jpg', 'image', 2_250_000, '2026-12-10T14:20:00', { asset: 'demo/photo-desert.svg' }),
        file('IMG_002.jpg', 'image', 2_950_000, '2026-12-19T16:55:00', { asset: 'demo/photo-mountains.svg' }),
        file('VID_001.mp4', 'video', 56_000_000, '2026-12-26T15:30:00'),
      ]),
      folder('Screenshots', dt('2026-12-25T22:10:00'), [
        file('Screenshot_001.png', 'image', 520_000, '2026-12-25T22:10:00', { asset: 'demo/photo-city.svg' }),
      ]),
    ]),
    folder('Download', dt('2026-12-23T09:40:00'), [
      file('update.zip', 'archive', 92_000_000, '2026-12-23T09:40:00'),
      file('manual.pdf', 'pdf', 760_000, '2026-12-12T12:30:00'),
      textFile('notes.txt', '2026-12-21T19:05:00', XIAOMI_NOTES_TEXT),
    ]),
    folder('Music', dt('2026-12-14T10:00:00'), [file('podcast.mp3', 'audio', 12_400_000, '2026-12-14T10:00:00')]),
    folder('Documents', dt('2026-12-18T11:30:00'), [
      textFile('todo.txt', '2026-12-18T11:30:00', 'TODO\n- бэкап\n- обновление\n- отчёт\n'),
    ]),
    textFile('info.txt', '2026-12-05T09:00:00', 'Xiaomi 13T\nAndroid 14\n256 ГБ встроенной памяти\n'),
  ]);
}

export function createInitialFs() {
  return {
    version: 1,
    local: { root: makeLocalRoot() },
    phones: {
      'dev-pixel-8-pro': { root: makePixelRoot() },
      'dev-xiaomi-13t': { root: makeXiaomiRoot() },
    },
  };
}

export const KIND_LABELS = {
  folder: 'Папка',
  image: 'Изображение',
  video: 'Видео',
  audio: 'Аудио',
  pdf: 'PDF-документ',
  text: 'Текстовый файл',
  archive: 'Архив',
  file: 'Файл',
};

export const KIND_ICONS = {
  folder: 'folder',
  image: 'image',
  video: 'video',
  audio: 'audio',
  pdf: 'fileText',
  text: 'text',
  archive: 'archive',
  file: 'file',
};

const EXT_KINDS = {};
for (const ext of ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'svg', 'avif', 'ico', 'heic']) EXT_KINDS[ext] = 'image';
for (const ext of ['mp4', 'm4v', 'webm', 'ogv', 'mov', 'mkv']) EXT_KINDS[ext] = 'video';
for (const ext of ['mp3', 'm4a', 'aac', 'wav', 'flac', 'ogg', 'opus']) EXT_KINDS[ext] = 'audio';
EXT_KINDS.pdf = 'pdf';
for (const ext of ['txt', 'log', 'md', 'json', 'html', 'htm', 'css', 'js', 'xml', 'ini', 'yaml', 'yml', 'csv']) {
  EXT_KINDS[ext] = 'text';
}
for (const ext of ['zip', 'rar', '7z', 'tar', 'gz']) EXT_KINDS[ext] = 'archive';

/** Определяет тип файла по расширению (для загружаемых файлов). */
export function kindOf(name) {
  const ext = String(name || '').split('.').pop().toLowerCase();
  return EXT_KINDS[ext] || 'file';
}
