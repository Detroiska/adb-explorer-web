# ADB Explorer — клиентская часть (React SPA)

Веб-приложение для удобного переноса файлов между компьютером и Android-устройством через ADB.
Учебный проект по дисциплине «Веб-технологии в бизнесе» (УрФУ, 2026).

**Демо на GitHub Pages:** https://detroiska.github.io/adb-explorer-web/

В этом репозитории — только Frontend part (React SPA), работающая в демо-режиме: файлы, устройства,
история передач и настройки хранятся в `localStorage`, а копирование и загрузка имитируются с прогрессом.
Полная версия вместе с локальным Node.js-сервером для реальной работы с ADB — в репозитории
[Detroiska/adb-explorer](https://github.com/Detroiska/adb-explorer).

## Стек

- React 19, Vite 8, React Router 7 (`HashRouter`)
- CSS с переменными, отдельные файлы стилей по разделам
- Шрифты Manrope и JetBrains Mono через `@fontsource-variable`
- Без сторонних UI-библиотек и менеджеров состояний

## Разделы

| Маршрут | Раздел | Содержимое |
|---|---|---|
| `#/` | Проводник | Стартовый экран: панели «Компьютер» и «Телефон», сортировка, выбор файлов, копирование, drag & drop, загрузка, папки, предпросмотр, передачи с прогрессом и отменой |
| `#/devices` | Устройства | Список устройств, форма добавления с валидацией, удаление, возврат демо-набора |
| `#/transfers` | Передачи | Журнал завершённых и отменённых операций, очистка истории |
| `#/docs` | Документация | Команды запуска, локальный сервер ADB, таблица API |
| `#/settings` | Настройки | Тема оформления, показ скрытых файлов, сброс данных |
| `*` | 404 | Страница «Такой страницы нет» |

## Запуск

Требуется Node.js 20.19+.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production-сборка в dist/
npm run preview  # предпросмотр сборки
```

> Если проект находится на файловой системе без поддержки символических ссылок (например, exFAT), выполните
> `npm install --no-bin-links`: скрипты `package.json` запускают Vite напрямую через Node.

## Формы и валидация

- **Добавить устройство** — модель (text), серийный номер (text с шаблоном и проверкой уникальности),
  Android (select), память (number), подключение (radio: USB / Wi-Fi), отладка по USB (checkbox).
- **Настройки** — тема (select: тёмная / светлая / системная) и показ скрытых файлов (checkbox).
- **Новая папка** (модальная форма) — имя (text) и панель (select).

Валидация: HTML5-атрибуты (`required`, `type`, `min`, `max`, `step`, `minLength`, `maxLength`, `pattern`)
и JavaScript-проверки. Ошибки выводятся под полями, фокус переходит к первому невалидному полю. После
отправки результат показывается рядом с формой и сохраняется в `localStorage`.

## Хранилище (localStorage)

| Ключ | Содержимое |
|---|---|
| `adbx.demoFs` | Демо-файловая система проводника |
| `adbx.devices` | Список устройств (по умолчанию два демо-устройства) |
| `adbx.transfers` | Журнал передач (до 30 записей) |
| `adbx.settings` | Тема и показ скрытых файлов |

## Структура

```text
.
├── public/                 # favicon и демо-изображения (SVG)
├── src/
│   ├── pages/              # Explorer, Devices, Transfers, Docs, Settings, NotFound
│   ├── components/         # Layout, Modal, Field, CodeBlock, ConfirmDialog, Icon
│   │   └── explorer/       # FilePane, TransferPanel, PreviewModal, CreateFolderModal
│   ├── context/            # SettingsContext, ToastContext
│   ├── hooks/              # useLocalStorage
│   ├── lib/                # format, storage, validators, fs, constants
│   ├── data/               # demo.js — устройства и демо-файловая система
│   └── styles/             # tokens, base, layout, components и стили разделов
├── .github/workflows/deploy.yml   # сборка и публикация на GitHub Pages
├── vite.config.js
└── package.json
```

## Адаптивность и доступность

- Ширины 390, 768, 992, 1200, 1440 px; горизонтального переполнения нет.
- До 900 px навигация сворачивается в бургер-меню; до 992 px панели проводника складываются друг под друга;
  до 640 px скрывается столбец даты.
- Семантическая разметка, skip-link, `aria-*`, focus trap и закрытие по Escape в модальных окнах,
  управление строками проводника с клавиатуры, поддержка `prefers-reduced-motion`.

## Публикация

Workflow `.github/workflows/deploy.yml` при push в `main` собирает проект и публикует `dist/` на GitHub Pages
(Settings → Pages → Source: GitHub Actions).

## Автор

Широков Архип Валерьевич, 2026. Учебный проект по дисциплине «Веб-технологии в бизнесе».
