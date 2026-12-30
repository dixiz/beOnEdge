# BeOnEdge Schedule

React-приложение для отображения расписания трансляций Be On Edge. Данные загружаются из опубликованной Google Sheets таблицы (CSV), дополняются прогнозом погоды (JSON) и сеткой комментаторов для отдельных 24-часовых эфиров. Расписание фильтруется, группируется по дням и показывается в виде адаптивных карточек событий.

Подробная документация: [PROJECT_DOCUMENTATION.md](./PROJECT_DOCUMENTATION.md).

## Возможности

- Загрузка расписания из Google Sheets CSV, с состояниями загрузки (скелетон), ошибки с кнопкой «Повторить» и пустого результата.
- Прогноз погоды по событиям (`public/data/weather_cache.json`, CI на `gh-pages`).
- Липкая шапка (десктоп) и нижняя навигация + bottom sheet «Настройки» (мобильные ширины ≤ 1023 px).
- Переключение времени: **МСК** / **Мой пояс**.
- Режимы: **Все дни** (сетка колонок по дням) и **По дням** (лента дней, переключение дня — нажатием по элементу ленты).
- Фильтры по сериям, дням, трассам и комментаторам: вкладки, поиск при длинных списках, предпросмотр количества событий, «ТОП»-метка приоритетных серий.
  - Пустая категория и категория «все значения» трактуются как отсутствие ограничения.
  - Клик по «Все …» снимает все значения категории, повторный клик — взводит все.
  - Снятие последнего значения не взводит «Все» автоматически.
  - Кнопка «Показать» остаётся на форме, но неактивна, если не выбрано ни одного значения во всех четырёх категориях (или подборка даёт 0 событий).
- Плашки активных фильтров с удалением отдельного значения и кнопкой «Сбросить всё».
- Статусы **ЭФИР** (зелёный, с пульсирующей точкой), **ОТМЕНЕНО** и **ЗАВЕРШЕНО** (красные); скрытие завершённых/отменённых по дням кнопкой «Показать / Скрыть».
- Жёлтые плашки-заголовки дней с датой, днём недели и количеством событий; липкие в режиме «Все дни».
- Лента дней на мобильных ширинах без видимой полосы прокрутки; день переключается только действием пользователя (нажатие/клавиатура).
- Светлая и тёмная темы; выбор в шапке (десктоп) и в «Настройках» (мобильные).
- Масштаб контента (zoom) 40–100 % с шагом 5 %.
- Настройки (тема, часовой пояс, режим, масштаб) сохраняются в `localStorage` (`boe:prefs`).
- Карточки: платформы («Где смотреть»: VK, Telegram, BCU Media, RuTube), комментаторы, live timing, spotter guide, календарь Google / `.ics`, модалка расписания комментаторов (Le Mans / GTWEC 24h), погода.

## Запуск

```bash
npm install
npm start
```

Приложение откроется на `http://localhost:3000`.

Опционально скопируйте `.env.example` в `.env.development` и задайте `REACT_APP_WEATHER_CACHE_URL`, если нужен другой URL кэша погоды.

## Скрипты

- `npm start` — dev-сервер.
- `npm run build` — production-сборка в `build/`.
- `npm test` — тесты CRA (`CI=true npx react-scripts test --watchAll=false` — однократный прогон).
- `npx tsc --noEmit` — проверка типов.
- `npm run deploy` — сборка и публикация `build/` в ветку `gh-pages`.

## Структура

```text
src/
  components/   UI: AppHeader, BottomNav, SettingsSheet, FilterPanel, DaySection,
                Header, DaySlider, ScheduleRows, ScheduleRow, StatusBadge,
                CommentatorScheduleTable, WeatherBadge, SegmentedControl,
                ZoomControl, ui/Modal, …
  constants/    URL CSV и погоды, список приоритетных серий
  hooks/        useBodyScrollLock, usePreferences (localStorage `boe:prefs`)
  types/        schedule, weather
  utils/        парсинг CSV, даты, статусы, фильтры, календари, погода, иконки
  App.tsx       оркестрация данных, фильтров, режимов и модалок
  App.css       layout, сетка дней, состояния загрузки/ошибки/пустоты
public/data/    weather_cache.json (dev / fallback)
.github/workflows/  update-weather.yml
```

Тесты: `src/App.test.tsx`, `src/components/FilterPanel.test.tsx`, `src/components/controls.test.tsx`, `src/components/ui/Modal.test.tsx`, `src/hooks/usePreferences.test.ts`, `src/utils/*.test.ts`.

## Источник данных

URL задаются в `src/constants/index.ts`:

- `CSV_URL` — основное расписание;
- `COMMENTATOR_SCHEDULE_CSV_URL` — лист с сеткой комментаторов;
- `WEATHER_CACHE_URL` — JSON прогноза (env или `./data/weather_cache.json`).

Ожидаемые колонки основного CSV:

```text
Live, Ended, Cancel, Date, Start, Championship, Stage, Place, Session,
PC, 0, 1, 2, RT, Commentator1, Commentator2, Optionally, Duration,
Live Timing, Rutube, VideoLink, Spotter
```

Обязательные поля строки: `Date`, `Start`, `Championship`, `Session`. Строка попадает в расписание при истинном `PC`. Общие колонки `0`, `1`, `2` управляют парами иконок Telegram и BCU с соответствующими номерами.

## Деплой

```bash
npm run deploy
```

Скрипт выполняет `npm run build`, затем публикует `build/` в ветку `gh-pages`. Workflow `Update Weather Data` обновляет `data/weather_cache.json` на той же ветке по расписанию.
