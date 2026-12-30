# BeOnEdge Schedule — подробная документация проекта

Документ описывает **текущее** состояние приложения: архитектуру, потоки данных, модули, UI и деплой. Актуален для каталога `schedule/` в репозитории beOnEdge.

---

## 1. Назначение

`BeOnEdge Schedule` — одностраничное React/TypeScript-приложение для отображения расписания трансляций и гоночных событий **Be On Edge**.

Приложение:

- загружает основное расписание из Google Sheets (CSV);
- загружает отдельный лист с сеткой комментаторов для длинных эндуранс-трансляций;
- подмешивает прогноз погоды из JSON-кэша;
- фильтрует, группирует и показывает события в адаптивном интерфейсе с hi-tech визуальным языком (тёмная/светлая тема, жёлтые акценты);
- поддерживает статусы **ЭФИР / Завершено / Отменено** и скрытие завершённых/отменённых по дням;
- даёт ссылки на платформы («Где смотреть»), календари, live timing, spotter guide и погоду;
- запоминает пользовательские настройки (тема, часовой пояс, режим, масштаб) в `localStorage`.

### Основной пользовательский сценарий

1. Пользователь открывает сайт (GitHub Pages или локально).
2. Приложение параллельно запрашивает: `CSV_URL`, `COMMENTATOR_SCHEDULE_CSV_URL`, `WEATHER_CACHE_URL`.
3. Пока данные грузятся — скелетон загрузки; при ошибке CSV — сообщение и кнопка «Повторить».
4. Пользователь выбирает **МСК** или **Мой пояс** (шапка на десктопе, «Настройки» на мобильном).
5. Пользователь выбирает **Все дни** или **По дням** (шапка или нижняя навигация; выбор дня в режиме «По дням» — только нажатием на элемент ленты дней).
6. Пользователь открывает **Фильтры** (модальная панель), выбирает значения по категориям серии / дни / трассы / комментаторы и применяет; при необходимости снимает отдельные значения через плашки активных фильтров.
7. Пользователь просматривает карточки: время, статус, этап/трассу, сессию, комментаторов, «Важно», погоду, кнопки календарей, live timing, spotter guide и блок «Где смотреть».
8. Для отдельных событий (24h Le Mans / GTWEC) доступно **Расписание комментаторов** в модальном окне.
9. Для дней с завершёнными или отменёнными событиями — кнопка **Показать / Скрыть**.

---

## 2. Технологии

| Категория | Версия / подход |
| --- | --- |
| React | 19.2.0 |
| React DOM | 19.2.0 |
| TypeScript | 4.9.5 |
| Create React App | react-scripts 5.0.1 |
| Стили | CSS без препроцессора; CSS Grid, Flexbox, CSS-переменные (`--color-*` в `src/index.css`) |
| Шрифт | Google Fonts — **Tektur** (подключён в `public/index.html`) |
| Хранение настроек | `localStorage`, ключ `boe:prefs` |
| Деплой | `gh-pages` → ветка `gh-pages` |
| CI | GitHub Actions — обновление `data/weather_cache.json` на `gh-pages` |

Тестирование: `@testing-library/react`, Jest (стандарт CRA). Production-сборка — статические файлы в `build/`.

---

## 3. Скрипты и окружение

Файл: `package.json`

```bash
npm install
npm start
npm run build
npm test
npx tsc --noEmit
npm run deploy
```

| Скрипт | Действие |
| --- | --- |
| `npm start` | Dev-сервер CRA (обычно `http://localhost:3000`) |
| `npm run build` | Production-сборка в `build/` |
| `npm test` | Интерактивные тесты CRA; `CI=true npx react-scripts test --watchAll=false` — однократный прогон |
| `npm run deploy` | `predeploy` → build, затем публикация `build/` в ветку `gh-pages` |

Переменные окружения (см. `.env.example`, `.env.development`, `.env.production`):

| Переменная | Назначение |
| --- | --- |
| `REACT_APP_WEATHER_CACHE_URL` | URL JSON с прогнозом; по умолчанию в коде — `./data/weather_cache.json` |

`homepage` в `package.json` задан как `"."` — относительные пути для GitHub Pages.

### 3.1. TypeScript / IDE

- Сборка CRA использует `typescript@^4.9.5` (см. `package.json`) — `target: es5`, `moduleResolution: node` в `tsconfig.json` не меняются.
- `tsconfig.json` содержит `"ignoreDeprecations": "6.0"` — подавляет предупреждения об устаревании `es5`/`node`-опций, которые показывает языковой сервис TypeScript 6+ в IDE. На сборку `npm run build` (TS 4.9.5) флаг не влияет.
- `src/react-app-env.d.ts` — помимо стандартной CRA-ссылки (`/// <reference types="react-scripts" />`) содержит `declare module` для `*.css`, `*.scss`, `*.sass`, `*.less`, `*.png`, `*.jpg`, `*.jpeg`, `*.gif`, `*.webp` — устраняет ложные ошибки типов IDE при импорте `App.css` и других статических ассетов.
- `src/setupTests.ts` — подключает `@testing-library/jest-dom` и мокает `ResizeObserver` и `Element.prototype.scrollIntoView`, отсутствующие в jsdom.

---

## 4. Структура проекта (файлы и папки)

```text
schedule/
├── .github/
│   └── workflows/
│       └── update-weather.yml      # CI: скачивание weather_cache.json в ветку gh-pages
├── .env.example
├── .env.development
├── .env.production
├── package.json
├── package-lock.json
├── tsconfig.json                   # ignoreDeprecations: 6.0 (см. §3.1)
├── README.md
├── PROJECT_DOCUMENTATION.md        # этот файл
├── GIT_BRANCHES_FIX.md             # заметки по веткам git (операционное)
├── fix-git-branches.ps1
├── public/
│   ├── index.html                  # точка входа HTML, шрифт Tektur
│   ├── favicon.svg / favicon.ico
│   ├── manifest.json
│   ├── robots.txt
│   ├── CNAME                       # домен GitHub Pages (если настроен)
│   ├── logo192.png, logo512.png
│   └── data/
│       └── weather_cache.json      # локальный/дефолтный кэш погоды для dev и fallback
└── src/
    ├── index.tsx                   # монтирование React (StrictMode)
    ├── index.css                   # дизайн-токены --color-*, body/html, фокус, sr-only
    ├── App.tsx                     # оркестрация: данные, фильтры, режимы, модалки
    ├── App.css                     # layout, sticky chrome, сетка дней, состояния загрузки/ошибки/пустоты
    ├── App.test.tsx                # интеграционные тесты приложения
    ├── react-app-env.d.ts          # CRA reference + declare module для статики
    ├── setupTests.ts               # jest-dom, моки ResizeObserver и scrollIntoView
    ├── assets/
    │   └── indy500.png             # промо EventLogo
    ├── constants/
    │   └── index.ts                # URL источников, TRUE_VALUES, DAYS_OF_WEEK, PRIORITY_SERIES
    ├── types/
    │   ├── schedule.ts             # ScheduleItem, DisplayScheduleItem, CommentatorSchedule*
    │   └── weather.ts              # WeatherCacheData, WeatherCacheEvent, WeatherForecastPoint
    ├── hooks/
    │   ├── useBodyScrollLock.ts    # reference-counted блокировка scroll body
    │   └── usePreferences.ts       # настройки пользователя + localStorage
    ├── utils/
    │   ├── csvParser.ts            # parseCSV, parseCommentatorScheduleCSV
    │   ├── weatherUtils.ts         # ключи событий, parseWeatherCache, tooltip
    │   ├── dateUtils.ts
    │   ├── timeUtils.ts
    │   ├── flagUtils.ts
    │   ├── iconUtils.ts
    │   ├── textUtils.ts            # formatChampionship, formatStage, pluralizeEvents
    │   ├── calendarUtils.ts
    │   ├── dataUtils.ts
    │   ├── scheduleFilters.ts      # модель фильтров и семантика выбора
    │   ├── scheduleStatus.ts       # предикаты статусов и подписи скрытых событий
    │   └── *.test.ts               # csvParser, iconUtils, scheduleFilters
    └── components/
        ├── AppHeader.tsx / AppHeader.css
        ├── BottomNav.tsx / BottomNav.css
        ├── SettingsSheet.tsx / SettingsSheet.css
        ├── FilterPanel.tsx / FilterPanel.css / FilterPanel.test.tsx
        ├── DaySection.tsx / DaySection.css
        ├── DaySlider.tsx / DaySlider.css
        ├── Header.tsx / Header.css
        ├── ScheduleRows.tsx
        ├── ScheduleRow.tsx / ScheduleRow.css
        ├── StatusBadge.tsx / StatusBadge.css
        ├── CommentatorScheduleTable.tsx
        ├── ScheduleIcons.tsx / ScheduleIcons.css
        ├── Commentator.tsx / Commentator.css
        ├── CalendarIcon.tsx
        ├── Optionally.tsx / Optionally.css
        ├── WeatherBadge.tsx / WeatherBadge.css
        ├── EventLogo.tsx / EventLogo.css
        ├── DonationButtons.tsx / DonationButtons.css
        ├── SegmentedControl.tsx / SegmentedControl.css
        ├── ZoomControl.tsx / ZoomControl.css
        ├── controls.test.tsx       # тесты SegmentedControl и ZoomControl
        └── ui/
            ├── Modal.tsx / Modal.css / Modal.test.tsx
```

Недавно удалённые неиспользуемые файлы: `DateDisplay.tsx/.css`, `DayOfWeekDisplay.tsx/.css`, `Menu.tsx/.css`, `src/logo.svg`, `src/reportWebVitals.ts`, `src/utils/timezoneUtils.ts`, `SUBAGENT_PROJECT_STRUCTURE.md`.

---

## 5. Архитектура и поток данных (обзор)

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                              App.tsx                                     │
└─────────────────────────────────────────────────────────────────────────┘
         │                    │                         │
         ▼                    ▼                         ▼
   CSV_URL              COMMENTATOR_SCHEDULE_CSV_URL   WEATHER_CACHE_URL
         │                    │                         │
         ▼                    ▼                         ▼
  parseCSV()         parseCommentatorScheduleCSV()   parseWeatherCache()
         │                    │                         │
         ▼                    ▼                         ▼
 originalSchedule     commentatorSchedule         weatherLookupMap
         │                    │                         │
         └──────────► convertedSchedule ◄──────────────┘
                    (PC, timezone, dates, weatherForecast)
                              │
                              ▼
                    normalizedSchedule (dd.mm.yy)
                              │
                              ▼
             ┌─────────────── AND ───────────────┐
             ▼                                    ▼
     filterLists (серии/дни/трассы/      filterSchedule(normalizedSchedule,
     комментаторы)                        appliedFilters, filterLists)
                                                  │
                                                  ▼
                    scheduleWithCarryover (+ isCarryover, startedLabel)
                                                  │
              ┌───────────────────────────────────┼───────────────────────┐
              ▼                                   ▼                       ▼
        displaySchedule                   byDay / rowsByDate        filteredDaysList
   (скрытые Ended/Cancel)              (группировка для UI)       → dayOptions (DaySlider)
              │
              ▼
        DaySection → Header + ScheduleRows → ScheduleRow
        (+ StatusBadge, WeatherBadge, CommentatorScheduleTable в Modal)
```

### Параллельные источники данных

1. **Расписание** — обязательно; при ошибке показывается `.error-state` с кнопкой «Повторить» (`scheduleRequestId` перезапускает запрос), меню/шапка/навигация скрыты (`showMenu = false`).
2. **Расписание комментаторов** — опционально для UX; ошибка только в модалке на спец-событиях.
3. **Погода** — опционально; при ошибке `weatherLookupMap` пуст, карточки без бейджа погоды.

---

## 6. Источники данных и константы

Файл: `src/constants/index.ts`

| Константа | Назначение |
| --- | --- |
| `CSV_URL` | Pub CSV основного листа Google Sheets |
| `COMMENTATOR_SCHEDULE_CSV_URL` | CSV листа `gid=1952221950` — сетка комментаторов по времени |
| `WEATHER_CACHE_URL` | `process.env.REACT_APP_WEATHER_CACHE_URL` или `./data/weather_cache.json` |
| `DAYS_OF_WEEK` | Русские названия дней для `dateUtils` |
| `TRUE_VALUES` | `['TRUE', 'true', '1', '✓']` для флагов |
| `DEFAULT_TIMEZONE` | `'GMT +3'` — в текущем UI не используется |
| `PRIORITY_SERIES` | `['Формула 1', 'Индикар', 'НАСКАР Кубок', 'WEC']` — приоритет в списке серий и метка «ТОП» |

---

## 7. Контракт CSV (основное расписание)

Ожидаемые заголовки (регистр при парсинге не важен — нормализуется к lowercase):

```text
Live, Ended, Cancel, Date, Start, Championship, Stage, Place, Session,
PC, 0, 1, 2, RT, Commentator1, Commentator2, Optionally, Duration,
Live Timing, Rutube, VideoLink, Spotter
```

Маппинг в `csvParser.ts` (`HEADER_MAP`):

| Колонка CSV | Поле `ScheduleItem` |
| --- | --- |
| Live | Live |
| Ended | Ended |
| Delay | Delay |
| Cancel | Cancel |
| Date | date |
| Start / Time | time |
| Championship | championship |
| Stage | stage |
| Place | place |
| Session | session |
| PC | PC |
| 0 / 1 / 2 | Channel0 / Channel1 / Channel2 |
| RT | RT |
| Commentator1 / Commentator2 | Commentator1 / Commentator2 |
| Optionally | Optionally |
| Duration | Duration |
| Live Timing | LiveTiming |
| Rutube | RuTube |
| VideoLink | VideoLink |
| Spotter | Spotter |

**Валидная строка:** заполнены `date`, `time`, `championship`, `session`.  
`place` не обязателен для парсера, но используется в UI и фильтре «Трассы».

**PC:** строка попадает в расписание, если `parseBooleanFlag(PC)` или значение `истина` (без учёта регистра) — см. `isScheduleFlagTrue` в `scheduleStatus.ts`. Тот же флаг включает иконку VK.

**Истинные флаги:** см. `TRUE_VALUES`; для PC дополнительно слово `истина`. Колонка `3` игнорируется. Каждая колонка `0`, `1`, `2` включает соответствующую пару иконок Telegram и BCU.

---

## 8. Контракт CSV (расписание комментаторов)

Парсер: `parseCommentatorScheduleCSV` в `csvParser.ts`.

- Первая колонка — имя комментатора.
- Колонки времени начинаются с индекса 3; заголовок колонки должен совпадать с `HH:MM` или `H:MM`.
- Ячейка считается «активной» (комментатор в эфире в этот слот), если значение не пустое и не `0`, `false`, `нет`.

Результат: `{ times: string[], rows: { commentator, slots: boolean[] }[] }`.

---

## 9. Контракт JSON (погода)

Типы: `src/types/weather.ts`.

```ts
WeatherCacheData {
  last_updated?: string;
  events: WeatherCacheEvent[];
}

WeatherCacheEvent {
  event_row?: number;
  Date, Start, Championship, Stage?;
  latitude?, longitude?;
  forecast: WeatherForecastPoint[];
}

WeatherForecastPoint {
  forecast_time_msk, forecast_time_local,
  temperature_2m, relative_humidity_2m,
  precipitation, wind_speed_10m, weather_code
}
```

Сопоставление с событием расписания: `buildWeatherEventKey` в `weatherUtils.ts` — нормализованные `date`, `time`, `championship`, `stage` (без точки в конце stage), joined через `|`.

---

## 10. Типы данных

### `ScheduleItem` (`src/types/schedule.ts`)

Поля CSV + опционально `weatherForecast?: WeatherForecastPoint[]` (добавляется в `App`, не из CSV).

### `DisplayScheduleItem` (`src/types/schedule.ts`)

`ScheduleItem` + `displayTime?`, `startedLabel?`, `isCarryover?`.

### `CommentatorScheduleData` / `CommentatorScheduleRow` (`src/types/schedule.ts`)

```ts
CommentatorScheduleRow { commentator: string; slots: boolean[] }
CommentatorScheduleData { times: string[]; rows: CommentatorScheduleRow[] }
```

### Типы фильтров (`src/utils/scheduleFilters.ts`)

| Тип | Назначение |
| --- | --- |
| `FilterKey` | `'series' \| 'days' \| 'tracks' \| 'commentators'` |
| `ScheduleFilters` | `Record<FilterKey, string[]>` |
| `FilterableScheduleItem` | `Pick<ScheduleItem, 'championship' \| 'date' \| 'place' \| 'Commentator1' \| 'Commentator2'>` |

### Типы `App.tsx` и компонентов

| Тип | Где | Назначение |
| --- | --- | --- |
| `ActiveFilterChip` | `AppHeader.tsx` | Плашка активного фильтра: `key`, `label`, `type`, `value` |
| `DayOption` | `DaySlider.tsx` | Элемент ленты дней: `date`, `dayName`, `shortLabel`, `dayNumber` |
| `ViewMode`, `Preferences`, `PreferencesPatch` | `hooks/usePreferences.ts` | Режим просмотра и сохраняемые настройки |
| `EventStatus` | `StatusBadge.tsx` | `'live' \| 'cancelled' \| 'ended'` |

---

## 11. Главный поток в `App.tsx`

### 11.1. Загрузка данных

Пять `useEffect`:

1. `fetch(CSV_URL)` → `parseCSV` → `originalSchedule` или `error`; повторный запуск по `scheduleRequestId` (кнопка «Повторить»). Пустой результат парсинга — ошибка «Данные не найдены».
2. `fetch(COMMENTATOR_SCHEDULE_CSV_URL)` → `parseCommentatorScheduleCSV` → `commentatorSchedule` или `commentatorScheduleError`; пустые `times`/`rows` считаются ошибкой.
3. `fetch(WEATHER_CACHE_URL)` → `parseWeatherCache` → `buildWeatherLookupMap` или пустая Map (без блокировки UI).
4. Синхронизация темы: `document.documentElement.dataset.theme = isLightTheme ? 'light' : 'dark'`.
5. Измерение высоты липкой шапки `.app-chrome` через `ResizeObserver` → `chromeHeight` → CSS-переменная `--chrome-height` на `.app-container`.

Блокировка прокрутки при модалках выполняется внутри `Modal` через `useBodyScrollLock(true)` (§20.3); отдельного состояния в `App` для этого нет.

### 11.2. `convertedSchedule`

1. Фильтр `PC` (`isScheduleFlagTrue`: истина / TRUE / ✓ / 1 / «истина»).
2. Обогащение `weatherForecast` из Map по `buildWeatherEventKey`.
3. При `useLocalTime` — `convertFromGMT3ToLocal` для каждой строки.
4. Фильтр дат: сегодня и позже **или** событие началось вчера и заканчивается сегодня или позже (по `Duration`).

### 11.3. `normalizedSchedule`

Дата приводится к короткому виду `DD.MM.YY` через `normalizeDateShort` (паддинг дня/месяца, последние 2 цифры года).

### 11.4. Списки для фильтров

| Список | Источник |
| --- | --- |
| `seriesList` | Уникальные `championship`; сортировка: `PRIORITY_SERIES` сверху, остальные `localeCompare('ru')` |
| `daysList` | Уникальные `date`, сортировка по `parseDate` |
| `tracksList` | Уникальные непустые `place`, `localeCompare('ru')` |
| `commentatorsList` | Commentator1/2; если оба пусты — значение **`Оригинальная дорожка`** (`ORIGINAL_COMMENTARY`) |

`filterLists` — объект `ScheduleFilters` из этих четырёх списков.

### 11.5. `appliedFilters` и `filteredSchedule`

- Начальное состояние применённых фильтров — пустые массивы `[]` («без ограничения»). Эффекта, заполняющего их полными списками при старте, нет.
- `filteredSchedule = filterSchedule(normalizedSchedule, appliedFilters, filterLists)`; расчёт полностью вынесен в `src/utils/scheduleFilters.ts` (§13).
- Пустой выбор категории и выбор всех значений одинаково означают отсутствие ограничения.

### 11.6. Carryover-события

`addCarryoverItems`:

- событие началось **вчера** и по `Duration` заканчивается **сегодня**;
- копия добавляется на сегодня с `isCarryover: true`, `startedLabel` вида «с DD.MM.YY», `date` — дата окончания, `time`/`displayTime` — время окончания;
- из итогового списка **удаляется** вчерашний день (`yesterdayStr`), чтобы не дублировать колонку.

Вспомогательные функции: `parseDurationMs`, `getStartDate`, `formatDateShort`.

### 11.7. Статусы и видимость строк

Предикаты — `src/utils/scheduleStatus.ts`:

| Функция | Логика |
| --- | --- |
| `isScheduleFlagTrue` | `parseBooleanFlag` или слово `истина` |
| `isScheduleItemEnded` | `Ended` истинный |
| `isScheduleItemCancelled` | `Cancel` истинный и **не** ended |
| `isScheduleItemLive` | `Live` истинный и **не** ended |
| `isScheduleItemHiddenByStatus` | ended **или** `Cancel` истинный |
| `getHiddenEventsToggleLabel` | «Показать/Скрыть завершённые [и отменённые] (N)» |

**По умолчанию** завершённые и отменённые **не показываются** в `displaySchedule` и в строках `byDay`, если дата **не** в `shownHiddenDays`.

- `endedDays` / `cancelledDays` — Set дат для показа кнопки toggle в заголовке дня.
- `hiddenEventCounts` — количество скрытых событий по дате.
- `handleToggleHiddenForDay(date)` — переключает дату в `shownHiddenDays` (без прокрутки страницы).

### 11.8. Группировка и сортировка

- `byDay` — ключ `` `${date}_${day}` ``, строки с учётом скрытия статусов.
- `rowsByDate` — из `displaySchedule` по `date` (режим «По дням»).
- `sortDayRows` — сначала carryover, затем по минутам времени.
- `filteredDaysList` / `dayOptions` — даты после применения фильтров и carryover для ленты дней (`DAY_SHORT_LABEL`: Пн…Вс; `dayNumber` — `DD.MM`).
- Эффект синхронизации `selectedDay`: в `byDay` выбирается первый день, если текущий пропал; в `all` — `null`.

### 11.9. Отступы под липкую шапку

`.app-chrome` — `position: sticky; top: 0` с `AppHeader` и (в режиме `byDay`) `DaySlider`. Высота измеряется `ResizeObserver`, пишется в `--chrome-height` на `.app-container`; заголовки дней используют `top: var(--chrome-height, 0px)`. Меню и слайдер не масштабируются.

`showMenu = !loading && !error && originalSchedule.length > 0` — шапка, лента дней, нижняя навигация, настройки, фильтры и `EventLogo` показываются только при успешных данных.

---

## 12. Состояние `App.tsx`

| State | Назначение |
| --- | --- |
| `originalSchedule` | Сырые данные после `parseCSV` |
| `loading`, `error` | Загрузка / ошибка CSV |
| `scheduleRequestId` | Триггер повторной загрузки расписания |
| `commentatorSchedule`, `commentatorScheduleLoading`, `commentatorScheduleError` | Данные сетки комментаторов |
| `weatherLookupMap` | Map ключ → массив точек прогноза |
| `preferences` (`usePreferences`) | `isLightTheme`, `useLocalTime`, `viewMode`, `contentScale` |
| `selectedDay` | Дата в режиме `byDay` |
| `isFilterOpen`, `isSettingsOpen` | Модальные панели |
| `appliedSeries/Days/Tracks/Commentators` | Применённые фильтры (пусто = без ограничения) |
| `shownHiddenDays` | Set дат, где показаны скрытые ended/cancel |
| `chromeHeight` | Высота `.app-chrome` для `--chrome-height` |
| `chromeRef` | Ссылка на `.app-chrome` |
| `touchStartRef` | Свайп между днями (mobile `byDay`) |

Производные значения (`useMemo`): `convertedSchedule`, `normalizedSchedule`, `seriesList`, `daysList`, `tracksList`, `commentatorsList`, `filterLists`, `appliedFilters`, `activeFilterLabels`, `filteredSchedule`, `scheduleWithCarryover`, `endedDays`, `cancelledDays`, `hiddenEventCounts`, `displaySchedule`, `filteredDaysList`, `dayOptions`, `byDay`, `rowsByDate`, `selectedDayRows`, `sortedSelectedDayRows`, `sortedDayEntries`.

Обработчики: тема (`handleToggleTheme`, `handleSetTheme`), время (`handleToggleTime`), режим (`handleToggleViewMode`), фильтры (`handleOpenFilter`, `handleCloseFilter`, `handleApplyFilter`, `handleResetFilter`, `removeFilterValue`), масштаб (`handleZoomIn`, `handleZoomOut`, `handleZoomReset`), скрытые события (`handleToggleHiddenForDay`), повтор загрузки (`handleRetrySchedule`).

---

## 13. Фильтры

Логика вынесена в `src/utils/scheduleFilters.ts`, UI — в `src/components/FilterPanel.tsx` (модальная панель на базе `Modal`, `variant="sheet"`).

### 13.1. Модель и семантика выбора

- Пустой массив и полный список значений категории одинаково означают **«без ограничения»**.
- `isFilterNarrowed(selected, all)` — `true` только для частичного выбора (`0 < selected.length < all.length`). Только суженные категории дают плашки и точку на вкладке.
- `toggleFilterValue(current, all, value)` — обычное переключение одного значения; снятие последнего выбранного даёт `[]`, а **не** возвращает «Все».
- `toggleAllValues(current, all)` — чекбокс «Все …»: если выбраны все значения — вернуть `[]`, иначе `[...all]`.
- `normalizeSelection` / `normalizeFilters` — каноническое отображение для панели: пустой и полный выбор показываются как «все отмечено».
- `removeFilterValue(current, _all, value)` — удаление значения с плашки; снятие последнего даёт `[]`.
- `matchesScheduleFilters` / `filterSchedule`:
  - серии, дни — пересечение по выбранным или по всем при пустом выборе;
  - трассы — при пустом/полном выборе не ограничивают; при суженном требуют непустой `place` из выбора;
  - комментаторы — OR по `Commentator1`/`Commentator2` и синтетическое значение `Оригинальная дорожка` для событий без комментаторов;
  - все категории объединяются через AND.

### 13.2. Панель `FilterPanel`

Props: `isLightTheme`, `lists`, `appliedFilters`, `previewItems` (`normalizedSchedule`), `onApply`, `onReset`, `onClose`.

- **Вкладки:** Серии, Дни, Трассы, Комментаторы (`FILTER_KEYS`, `role="tablist"`). Клавиатура: стрелки, Home/End; roving `tabIndex`. Точка на вкладке при суженной категории.
- **Состояние выбора** инициализируется `normalizeFilters(appliedFilters, lists)` — при открытии без ограничений (и после «Сбросить») отмечены все значения, «Все» взведено.
- **Счётчик:** «Выбраны все · N» / «Выбрано N из M» / «Ничего не выбрано».
- **Поиск** показывается, если в категории больше 8 значений; ищет по отформатированной подписи (для дней — `DD.MM.YY, день недели`).
- **Список:** строка «Все …» + значения; приоритетные серии получают метку «ТОП» и класс `filter-option--priority`. Строка чекбокса вынесена в локальный переиспользуемый компонент `FilterOption`.
- **Предпросмотр:** `previewCount = filterSchedule(previewItems, selection, lists).length`.
- **Кнопка «Показать»** присутствует всегда:
  - `disabled`, если во всех четырёх категориях пусто (`!hasAnySelection`) **или** `previewCount === 0`;
  - подпись: «Показать N событие/события/событий» (`pluralizeEvents`), «Ничего не найдено» при нулевом предпросмотре, «Показать» при полностью пустом выборе.
- **Подсказки (`role="status"`):** «Выберите хотя бы одно значение, чтобы применить фильтр.» при пустом выборе во всех категориях; «Под выбранные фильтры ничего не попадает…» при `previewCount === 0` и наличии выбора.
- **«Сбросить»** вызывает `onReset` в `App`: применённые фильтры заполняются полными списками (без ограничений), панель закрывается, страница прокручивается вверх.
- **«Показать»** вызывает `onApply(selection)`: состояние записывается как есть (пустая категория = без ограничения), панель закрывается, страница прокручивается вверх.

### 13.3. Плашки активных фильтров

`activeFilterLabels` в `App.tsx` строятся только для суженных категорий; для дней подпись включает дату и день недели. Плашки выводятся в `AppHeader` (`.app-header__chips`): кнопка удаления значения (`removeFilterValue`) и «Сбросить всё» (`handleResetFilter`). Бейдж с количеством ограничений есть на кнопке «Фильтры» в шапке и в нижней навигации.

---

## 14. Режимы отображения

### `viewMode = 'all'`

- `.schedule-grid` с колонками `DaySection` (отсортированы по дате). На ≥1240 px — многоколоночная сетка `repeat(auto-fit, minmax(380px, 1fr))`, иначе одна колонка (max-width 920 px).
- `DaySection` — `<section>` с `aria-labelledby`, липкий `.day-section__header` (`top: var(--chrome-height)`), внутри `Header` и `ScheduleRows`.
- `Header` — жёлтая плашка: дата (`DD.MM.YY`), день недели, количество событий и кнопка «Показать/Скрыть завершённые [и отменённые] (N)» при наличии скрытых событий.

### `viewMode = 'byDay'`

- `DaySlider` в липкой шапке под `AppHeader` (не `fixed`, а часть `.app-chrome`).
- Одна колонка `.schedule-single` с `DaySection single` для `selectedDay`.
- Переключение дня — только нажатием по элементу `DaySlider` или клавишами ←/→/Home/End; прокрутка и свайп день не меняют.

`DaySlider`: `role="group"`, кнопки с `aria-pressed`, `aria-current="date"`, roving `tabIndex`, клавиши ←/→/Home/End, автоцентрирование активного дня через `scrollIntoView`. На ≤1023 px полоса прокрутки ленты скрыта (`scrollbar-width: none`, WebKit — `display: none`); прокрутка ленты не переключает день — выбор только по нажатию/клавиатуре.

---

## 15. Статусы и карточка (`ScheduleRow`)

### 15.1. `StatusBadge`

Общий компонент `StatusBadge.tsx` + `StatusBadge.css`:

| `status` | Текст | Цвет |
| --- | --- | --- |
| `live` | ЭФИР (с пульсирующей точкой) | `--color-live` (зелёный: `#4dd6a3` тёмная / `#116a4d` светлая) |
| `cancelled` | ОТМЕНЕНО | `--color-danger` (красный) |
| `ended` | ЗАВЕРШЕНО | `--color-danger` (красный) |

Время идущего события также подсвечивается `--color-live` (`.event-card__time--live`).

### 15.2. Структура карточки

```text
article.event-card.schedule-row-wrapper
├── .event-card__main
│   ├── .event-card__time-col
│   │   ├── .event-card__started (для carryover: «с DD.MM.YY · до»)
│   │   ├── time.event-card__time
│   │   └── StatusBadge (live / cancelled / ended)
│   └── .event-card__body
│       ├── h3.event-card__series
│       ├── .event-card__meta (этап · трасса)
│       ├── .event-card__session
│       ├── .event-card__commentators (Commentator[])
│       ├── .event-card__important (Optionally)
│       └── .event-card__weather (WeatherBadge, если есть прогноз и событие не ended/cancelled)
├── footer.event-card__footer
│   ├── .event-card__actions (Расписание комментаторов?, Google Календарь, .ics, Live timing?, Spotter Guide?)
│   └── .event-card__broadcast («Где смотреть» + ScheduleIcons)
└── Modal (расписание комментаторов, при открытии)
```

- Комментаторы: пустые оба поля → одна строка «Оригинальная дорожка» с `isFallback`.
- Live timing / Spotter: кнопка, если значение заполнено и не равно «нет» (без учёта регистра).
- Погода **не** показывается для ended/cancelled.
- Подвал карточки уплотнён на всех ширинах: `.event-card__footer` — `gap: 2px 16px; padding: 4px 10px`, кнопки действий `min-height: 36px`; на ≤720 px — `padding: 2px 6px 4px; gap: 0 8px`, кнопки `min-height: 44px`, блок «Где смотреть» переносится на отдельную строку.
- Кнопка «Расписание комментаторов» показывается на спец-событиях, когда данные загружаются, загружены или есть ошибка (см. §18).

`ScheduleRows.tsx` отвечает за маппинг строк в `ScheduleRow`: ключи, вычисление props (`showPC`, `tgNumbers`, `bcuNumbers`, `showRT`, флаги статусов), определение спец-событий и передачу `commentatorSchedule` только им.

---

## 16. Масштабирование (`ZoomControl`, `usePreferences`)

Константы в `src/hooks/usePreferences.ts`:

```ts
MIN_CONTENT_SCALE = 0.4
MAX_CONTENT_SCALE = 1
CONTENT_SCALE_STEP = 0.05
```

- Масштаб применяется как CSS `zoom` на `.schedule-content-zoom`; шапка и лента дней **не** масштабируются.
- `ZoomControl` — переиспользуемый компонент: кнопки **−** / **+** и центральная кнопка с текущим процентом (`formatScalePercent`), сбрасывающая до 100 %. Кнопки блокируются на границах (`MIN`/`MAX`), у всех есть `aria-label` с текущим значением.
- `ZoomControl` используется в `AppHeader` (десктоп ≥1280 px) и в `SettingsSheet` (мобильные и ширины 1024–1279 px).

---

## 17. Погода (`WeatherBadge`)

- Компонент: `WeatherBadge.tsx` + `WeatherBadge.css`.
- Показ: кнопка-бейдж в теле карточки (`.event-card__weather`, после блока `Optionally`). Оформлена как компактная плашка на токенах: `surface-2`, рамка `color-border`, скругление `radius-control`, иконка + температура + описание + «Прогноз ›»; hover — жёлтая рамка и акцентный текст действия; на ≤720 px высота 44 px.
- Клик открывает модалку `Modal` (`variant="dialog"`, `title="Прогноз погоды"`): блок события (`eventName` + `eventDetails`), пояснение про время, список прогноза, сгруппированный по датам МСК (заголовки `DD.MM`). Каждая строка: время МСК (`forecast_time_msk`), местное время на трассе (`forecast_time_local`, с датой, если она отличается от даты группы), иконка, температура, описание, метрики; у первой точки — метка «Старт».
- Точки сортируются по `forecast_time_msk`; при пустом массиве компонент ничего не рендерит.
- Иконки по WMO-подобному `weather_code`; палитра иконок задаётся CSS-переменными `--weather-*` на `.weather-badge`/`.weather-panel` с переопределением для `[data-theme='light']`. Остальное оформление наследует токены темы страницы.
- `parseForecastTime`, `formatWeatherDetails`, `formatWeatherTooltip`, `getWeatherDescription` в `weatherUtils.ts` (покрыты `weatherUtils.test.ts`); компонент — `WeatherBadge.test.tsx`.
- Бейдж скрыт для ended/cancelled событий.

---

## 18. Расписание комментаторов на карточке

Условие `isCommentatorScheduleEvent` в `ScheduleRows.tsx`:

- WEC + сессия `94-я гонка "24 часа Ле-Мана"` (сравнение championship без учёта регистра);
- `ГТВЧ Европа (Эндуранс)` + сессия `Гонка (24 часа)`.

На таких строках показывается кнопка «Расписание комментаторов»; данные — общий `commentatorSchedule` из `App`. Модалка (`Modal`, `variant="dialog"`) рендерит:

- состояние загрузки / ошибки;
- `CommentatorScheduleTable` с `variant="desktop"` и `variant="mobile"` (CSS показывает нужный вариант: desktop >720 px, mobile ≤720 px).

`CommentatorScheduleTable.tsx` — переиспользуемый компонент: палитра `COMMENTATOR_SCHEDULE_COLORS`, цвет строки через CSS-переменную `--commentator-schedule-color`, ячейки с `aria-label` «присутствует/нет».

---

## 19. Общие и прикладные компоненты

### `ui/Modal.tsx`

Базовое модальное окно для всех панелей и диалогов:

- портал в `document.body`;
- `role="dialog"`, `aria-modal`, подпись через `title` / `header` / `labelledBy` / `ariaLabel`;
- варианты `dialog` и `sheet`, тема через `data-theme`;
- фокус-трап по Tab/Shift+Tab, закрытие по Escape и по клику на подложку, возврат фокуса на триггер;
- `useBodyScrollLock(true)` на время открытия;
- опциональный `footer`.

Используется в `FilterPanel`, `SettingsSheet`, `WeatherBadge`, модалке расписания комментаторов.

### `SegmentedControl.tsx`

Радиогруппа `role="radiogroup"` с `aria-label`; контролируемое значение, `onChange(value)`; используется для времени (МСК / Мой пояс), режима (Все дни / По дням), темы (Тёмная / Светлая).

### `AppHeader.tsx` / `AppHeader.css`

Липкая шапка `.app-header` внутри `.app-chrome`:

- бренд `BEONEDGE` — ссылка на https://vk.ru/be_on_edge (новая вкладка, `rel="noopener noreferrer"`), `DonationButtons` (десктоп);
- `SegmentedControl` часового пояса («Часовой пояс») и режима («Режим просмотра»);
- кнопка «Фильтры» с бейджем количества активных ограничений;
- `ZoomControl`, кнопка «Настройки расписания», кнопка переключения темы;
- строка плашек активных фильтров с кнопкой «Сбросить всё».

Адаптивность: на 1024–1279 px скрывается `ZoomControl` и текст кнопки «Фильтры», появляется кнопка настроек; на ≤1023 px скрываются донат-кнопки, контролы и действия — остаются бренд и плашки, управление уходит в `BottomNav` и `SettingsSheet`.

### `BottomNav.tsx` / `BottomNav.css`

Фиксированная нижняя навигация (только ≤1023 px, `z-index: 990`): «Все дни», «По дням» (`aria-current="page"`), «Фильтры» (бейдж), «Настройки».

### `SettingsSheet.tsx` / `SettingsSheet.css`

Bottom sheet на базе `Modal` (`variant="sheet"`): часовой пояс (`SegmentedControl`), масштаб (`ZoomControl`), оформление (`SegmentedControl` темы), поддержка проекта (`DonationButtons`), примечание о сохранении настроек на устройстве.

### `DonationButtons.tsx`

Ссылки `DA` (DonationAlerts) и `ODA` (be-on-edge.oda.digital).

### `EventLogo.tsx`

Промо Indianapolis 500 (`src/assets/indy500.png`): ротация двух сообщений каждые 5 секунд, скрывается после `HIDE_AFTER` (25.05.2026). Декоративный (`aria-hidden`).

### `ScheduleIcons.tsx`

Платформы в блоке «Где смотреть»: VK (по `PC`, ссылка из `VideoLink` или профиль VK), Telegram (номера из `Channel0`–`Channel2`), BCU Media (те же номера), RuTube (по `RT`, ссылка из `RuTube` при наличии).

### `Commentator.tsx`

Иконка микрофона + имя; `isFallback` для «Оригинальной дорожки».

### `Optionally.tsx`

«Важно: …» с жёлтой левой границей.

### `CalendarIcon.tsx`

SVG-иконка календаря с буквой (`G`, `.ics`).

---

## 20. Утилиты и хуки

| Модуль | Назначение |
| --- | --- |
| `csvParser.ts` | CSV строки с кавычками; `parseCSV`, `parseCommentatorScheduleCSV` |
| `weatherUtils.ts` | Ключи событий, lookup-map, parse JSON, разбор и форматирование времени, описания, метрики и tooltip погоды |
| `dateUtils.ts` | `parseDate`, `isDateEqualOrAfterToday`, `getDayOfWeekFromDate`, `convertFromGMT3ToLocal` |
| `timeUtils.ts` | `normalizeTime` → `HH:MM` |
| `flagUtils.ts` | `parseBooleanFlag` по `TRUE_VALUES` |
| `iconUtils.ts` | `getTgNumbers`, `getBcuNumbers` из `Channel0`–`Channel2` |
| `textUtils.ts` | `formatChampionship` (точка в конце), `formatStage` (без точки), `pluralizeEvents` |
| `urlUtils.ts` | `normalizeExternalUrl` — добавляет `https://` к внешним ссылкам без схемы, отбрасывает пустые значения и «нет» |
| `calendarUtils.ts` | Google Calendar URL, iCal-файл (GMT+3, `Duration` или +2 ч), скачивание |
| `dataUtils.ts` | `groupBy` |
| `scheduleFilters.ts` | Модель фильтров и семантика выбора (§13.1) |
| `scheduleStatus.ts` | Предикаты статусов и подписи скрытых событий (§11.7) |

### 20.1. `dateUtils.ts` — обработка невалидных дат

- `parseDate` при отсутствующих/некорректных компонентах возвращает `new Date(NaN)` без побочных эффектов.
- `isDateEqualOrAfterToday` и `getDayOfWeekFromDate` тихо возвращают безопасное значение по умолчанию (`false` / `'неизвестно'`), если `parseDate` дал `NaN`.
- `console.error` в `catch` остаётся только для непредвиденных исключений, не для рутинного invalid-date парсинга.

### 20.2. `usePreferences.ts`

- Ключ `localStorage`: `boe:prefs`.
- Форма: `{ isLightTheme, useLocalTime, viewMode, contentScale }`.
- По умолчанию: тёмная тема, МСК, `viewMode: 'all'`, масштаб `1`.
- `sanitizePreferences` отбрасывает некорректные поля, клампит масштаб в `[0.4, 1]` и привязывает к шагу `0.05`; `loadPreferences` / `savePreferences` безопасно работают при недоступном или переполненном хранилище (fallback — значения в памяти).
- `usePreferences(storage?)` возвращает `{ preferences, updatePreferences }`; патч может быть объектом или функцией от предыдущего состояния.

### 20.3. `useBodyScrollLock.ts`

Reference-counted блокировка прокрутки: несколько модалок могут держать lock одновременно; блокируется `body` и `documentElement`, компенсируется ширина полосы прокрутки через `padding-right`, сохраняются и восстанавливаются `overflow` и `overscroll-behavior`.

---

## 21. Стили и токены

| Файл | Зона ответственности |
| --- | --- |
| `index.css` | Дизайн-токены `--color-*` (тёмная тема по умолчанию, светлая — `[data-theme='light']`), Tektur, `body/html`, `:focus-visible`, `.sr-only`, `::selection`, `prefers-reduced-motion` |
| `App.css` | `.app-container`, `.app-chrome` (sticky), `.schedule-container`, `.schedule-grid`/`.schedule-single`, скелетон загрузки, состояния ошибки/пустоты, адаптивные отступы |
| `AppHeader.css` | Шапка, бренд, контролы, кнопки, плашки активных фильтров |
| `BottomNav.css` | Фиксированная нижняя навигация ≤1023 px |
| `FilterPanel.css` | Вкладки, список, поиск, подвал модалки фильтров |
| `SettingsSheet.css` | Секции bottom sheet настроек |
| `DaySection.css` | `.day-section`, липкий заголовок (`top: var(--chrome-height)`), список строк |
| `Header.css` | Жёлтая плашка дня, кнопка скрытия событий |
| `DaySlider.css` | Лента дней (на ≤1023 px скрытая полоса прокрутки) |
| `ScheduleRow.css` | Карточка, подвал, кнопки действий, «Где смотреть», модалка комментаторов |
| `StatusBadge.css` | Бейджи статусов и пульсация точки |
| `WeatherBadge.css` | Бейдж и модалка погоды |
| `ui/Modal.css` | Подложка и панель модалок (`dialog`/`sheet`), темы |
| Остальные component CSS | Локальные блоки (`ScheduleIcons`, `Commentator`, `Optionally`, `EventLogo`, `DonationButtons`, `SegmentedControl`, `ZoomControl`) |

Токены в `index.css` (тёмная / светлая):

- `--color-bg`, `--color-surface`, `--color-surface-2`, `--color-surface-3`, `--color-text`, `--color-text-muted`, `--color-text-dim`, `--color-border`, `--color-border-strong`;
- `--color-accent` (`#ffd600`), `--color-accent-soft`, `--color-accent-contrast`, `--color-accent-text`;
- `--color-live` (зелёный: `#4dd6a3` / `#116a4d`), `--color-danger` (`#ff7a70` / `#b42318`), `--color-warning`, `--color-info`, `--color-success`;
- `--color-focus`, `--color-header-bg`, `--color-scrim`, тени, `--radius-card`, `--radius-control`.

Для совместимости с переиспользуемыми компонентами оставлены legacy-алиасы `--boe-color-text-muted`, `--boe-radius-control`, `--boe-transition-fast`, `--boe-transition-base` (в светлой теме — только `--boe-color-text-muted`).

Основные брейкпоинты:

- **≥1240 px** — многоколоночная сетка `.schedule-grid`;
- **1024–1279 px** — в шапке скрыт `ZoomControl`, показана кнопка настроек, скрыт текст «Фильтры»;
- **≤1023 px** — мобильная схема: `BottomNav`, упрощённая шапка, скрытая полоса прокрутки ленты дней, bottom sheet для настроек и фильтров;
- **≤720 px** — компактная карточка (время в строку), уменьшенные отступы;
- **≤560 px** — адаптив модалки погоды; **≤480 px** — модалки/фильтры; **≤380 px** — мелкие подписи кнопок карточки.

---

## 22. Связи между модулями (import graph)

```text
App.tsx
├── constants/index.ts
├── types/schedule.ts, types/weather.ts
├── hooks/usePreferences.ts
├── utils/csvParser.ts (timeUtils, dateUtils)
├── utils/weatherUtils.ts
├── utils/dateUtils.ts, dataUtils.ts
├── utils/scheduleFilters.ts
├── utils/scheduleStatus.ts
├── components/AppHeader.tsx
│   ├── SegmentedControl.tsx
│   ├── ZoomControl.tsx
│   └── DonationButtons.tsx
├── components/DaySlider.tsx
├── components/BottomNav.tsx
├── components/SettingsSheet.tsx
│   ├── ui/Modal.tsx → hooks/useBodyScrollLock.ts
│   ├── SegmentedControl.tsx
│   ├── ZoomControl.tsx
│   └── DonationButtons.tsx
├── components/FilterPanel.tsx
│   ├── ui/Modal.tsx
│   ├── utils/scheduleFilters.ts
│   ├── utils/dateUtils.ts
│   ├── utils/textUtils.ts
│   └── constants/index.ts
├── components/EventLogo.tsx
└── components/DaySection.tsx
    ├── Header.tsx (scheduleStatus, textUtils)
    └── ScheduleRows.tsx
        ├── flagUtils, iconUtils, scheduleStatus
        └── ScheduleRow.tsx
            ├── ScheduleIcons.tsx
            ├── Commentator.tsx
            ├── Optionally.tsx
            ├── CalendarIcon.tsx
            ├── CommentatorScheduleTable.tsx
            ├── StatusBadge.tsx
            ├── WeatherBadge.tsx → ui/Modal.tsx
            ├── ui/Modal.tsx
            └── utils: timeUtils, calendarUtils, textUtils
```

---

## 23. Render tree (упрощённо)

```text
App (app-container, --chrome-height, touch handlers)
├── .app-chrome (sticky, ResizeObserver)
│   ├── AppHeader (brand, время, режим, фильтры, zoom, настройки, тема, плашки)
│   └── DaySlider? (только byDay)
├── main.schedule-container
│   ├── .event-banner → EventLogo?
│   └── .schedule-content-zoom (zoom: contentScale)
│       ├── loading-state (skeleton)
│       ├── error-state (сообщение + «Повторить»)
│       ├── empty-state (сообщение + «Сбросить фильтры»?)
│       ├── [all] .schedule-grid → DaySection[]
│       │   ├── .day-section__header (sticky) → Header
│       │   └── .day-section__rows → ScheduleRows → ScheduleRow[]
│       └── [byDay] .schedule-single → DaySection single
├── BottomNav? (≤1023 px)
├── SettingsSheet? (Modal sheet)
└── FilterPanel? (Modal sheet)
```

Порталы (в `document.body`): `FilterPanel`, `SettingsSheet`, `WeatherBadge`, модалка расписания комментаторов — все через `Modal`.

---

## 24. Темы

`isLightTheme` из `usePreferences`:

- выставляет `document.documentElement.dataset.theme = 'light' | 'dark'` — переключаются CSS-переменные `--color-*`;
- дополнительно навешивает классы `app-container--light` / `app-container--dark`;
- модалки получают тему через `data-theme` на панели;
- на ≤1023 px переключатель темы находится в `SettingsSheet`, на десктопе — кнопка в `AppHeader`.

Светлая тема: светлый фон `#f4f1e8`, жёлтый акцент `#ffd600`, тёмный текст.  
Тёмная тема: фон `#0b0d10`, жёлтый акцент `#ffd600`, светлый текст.

---

## 25. Интеграции

| Интеграция | Реализация |
| --- | --- |
| Google Calendar | `generateGoogleCalendarUrl` + `window.open` |
| iCalendar / Яндекс | `downloadICalendarFile` |
| Live Timing | кнопка-секундомер, если URL заполнен и ≠ «нет» |
| Spotter Guide | кнопка в подвале карточки, если `Spotter` заполнен и ≠ «нет» |
| Платформы | VK / Telegram / BCU Media / RuTube в `ScheduleIcons` |
| Погода | JSON-кэш + модалка `WeatherBadge` |

---

## 26. CI: обновление погоды

Файл: `.github/workflows/update-weather.yml`

- Триггер: cron каждый час (`15 * * * *`) и `workflow_dispatch`.
- Checkout ветки **`gh-pages`**.
- `curl` weather JSON с внешнего сервера → `data/weather_cache.json`.
- Commit/push при изменениях.

Production-сайт читает `./data/weather_cache.json` относительно корня Pages; локально — копия в `public/data/`.

---

## 27. Важные особенности поведения

- Завершённые и отменённые **скрыты по умолчанию**; показ — per-day через `shownHiddenDays`.
- **Ended** блокирует трактовку Live и Cancelled на карточке; `isCancelled` не срабатывает при `Ended`.
- Carryover не показывает вчерашнюю колонку, только сегодняшнюю копию (событие должно заканчиваться именно сегодня).
- `showMenu` false при loading/error/пустом CSV — пользователь видит только загрузку/ошибку.
- Пустой выбор в категории фильтра = «без ограничения»; «Показать» заблокирована, только когда пусты все четыре категории или предпросмотр даёт 0 событий.
- В панели фильтров «Все» отмечено только при выборе всех значений; снятие последнего значения не взводит «Все» автоматически.
- Применение и сброс фильтров прокручивают страницу вверх (`scrollToPageTop`, smooth, уважает `prefers-reduced-motion`); переключение скрытых событий страницу не прокручивает.
- Масштаб — CSS `zoom`, не `transform`; шапка и лента дней не масштабируются.
- Фильтр трасс сопоставляет `place`; пустой `place` не матчится при суженном выборе трасс.
- Комментатор «Оригинальная дорожка» — синтетическая опция фильтра, не поле CSV.
- Статус «ЭФИР» — зелёный, «ОТМЕНЕНО» и «ЗАВЕРШЕНО» — красные; время идущего события зелёное.
- Заголовок дня — жёлтая плашка (дата 30 px, на ≤720 px — 26 px; день недели 15 px), липкая в режиме «Все дни».
- Настройки сохраняются в `localStorage` под ключом `boe:prefs` и переживают перезагрузку.

---

## 28. Технический долг

### Безопасный

- Удалить или задействовать `DEFAULT_TIMEZONE` в `constants/index.ts` (не используется).
- Удалить `web-vitals` из `package.json`, если он не нужен (импорт и вызов `reportWebVitals` уже удалены).
- Удалить `EventLogo` и ассет после окончания промо-периода (сам компонент скрывается после 25.05.2026).

### Средний

- Дублирование иконок (шестерёнка, фильтр, крестик) между `AppHeader`, `BottomNav`, `Modal`.
- Перенести `addCarryoverItems`, `parseDurationMs`, `getStartDate`, `DAY_SHORT_LABEL`, `sortDayRows` из `App.tsx` в утилиты — уменьшит размер корневого компонента.
- Единый формат дат между `App.tsx`, `FilterPanel` и `dateUtils`.

### Осторожный

- Carryover при `useLocalTime` — перепроверка границ «вчера/сегодня».
- Замена CSS `zoom` на `transform: scale` (влияет на sticky и scroll).
- Расширение набора тестов на погоду и расписание комментаторов.

---

## 29. Проверка после изменений

```bash
npx tsc --noEmit
CI=true npx react-scripts test --watchAll=false
npm run build
```

Ручной чеклист:

- загрузка CSV, скелетон, ошибка сети и кнопка «Повторить»;
- МСК / Мой пояс;
- Все дни / По дням, лента дней, выбор дня только нажатием/клавиатурой, скрытая полоса прокрутки на ≤1023 px;
- фильтры: вкладки, поиск, «Все» снимает/взводит всё, снятие последнего значения, счётчик, предпросмотр, неактивная «Показать» при пустом выборе, сброс, приоритетные серии, плашки и их удаление;
- скрытие/показ ended/cancel по дням;
- липкая шапка и заголовки дней;
- carryover («с … · до», время окончания);
- статусы: зелёный «ЭФИР», красные «ОТМЕНЕНО» / «ЗАВЕРШЕНО»;
- иконки платформ, RT, spotter, live timing;
- календарь Google / .ics;
- погода (бейдж + модалка), отсутствие при ended/cancel;
- расписание комментаторов на Le Mans / GTWEC 24h (desktop и mobile таблицы);
- `ZoomControl` в шапке и в настройках;
- нижняя навигация и `SettingsSheet` на мобильном, сохранение настроек после перезагрузки;
- обе темы.

---

## 30. Связанные документы

- `README.md` — краткий обзор и быстрый старт.
- `.env.example` — переменная погоды для CRA.

---

*Последняя синхронизация документа с кодовой базой: актуальное состояние после редизайна (липкая шапка + нижняя навигация + `SettingsSheet`, `FilterPanel` с новой семантикой выбора, `StatusBadge`, `CommentatorScheduleTable`, общий `Modal`, `usePreferences` с `localStorage`), доработок (жёлтые заголовки дней, уплотнённый подвал карточки, зелёный «ЭФИР» / красные остальные статусы, скрытая полоса прокрутки ленты дней, чистка удалённых модулей) и фиксов `dateUtils.ts` (см. §20.1).*
