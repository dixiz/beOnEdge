import React from 'react';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import App from './App';
import {
  COMMENTATOR_SCHEDULE_CSV_URL,
  CSV_URL,
  WEATHER_CACHE_URL,
} from './constants';
import { PREFERENCES_STORAGE_KEY } from './hooks/usePreferences';

const pad = (value: number) => String(value).padStart(2, '0');
const toCsvDate = (date: Date) =>
  `${pad(date.getDate())}.${pad(date.getMonth() + 1)}.${date.getFullYear()}`;

const today = new Date();
today.setHours(0, 0, 0, 0);
const tomorrow = new Date(today);
tomorrow.setDate(today.getDate() + 1);

const scheduleCsv = [
  'date,start,championship,stage,place,session,pc,commentator1',
  `${toCsvDate(today)},14:00,Формула 1,Гран-при Монако,Монако,Гонка,TRUE,Иванов`,
  `${toCsvDate(tomorrow)},16:30,Индикар,Гран-при Индианы,Индианаполис,Практика,TRUE,Петров`,
].join('\n');

const commentatorCsv = 'Комментатор,,,10:00,10:30\nИванов,,,1,0';

const jsonResponse = (body: string) =>
  Promise.resolve({ ok: true, text: () => Promise.resolve(body) } as Response);

const installFetchMock = () => {
  const fetchMock = jest.fn((input: RequestInfo | URL) => {
    const url = String(input);
    if (url === CSV_URL) return jsonResponse(scheduleCsv);
    if (url === COMMENTATOR_SCHEDULE_CSV_URL) return jsonResponse(commentatorCsv);
    if (url === WEATHER_CACHE_URL) return jsonResponse(JSON.stringify({ events: [] }));
    return Promise.resolve({ ok: false, text: () => Promise.resolve('') } as Response);
  });
  global.fetch = fetchMock as unknown as typeof fetch;
  return fetchMock;
};

beforeEach(() => {
  localStorage.clear();
  document.documentElement.removeAttribute('data-theme');
  window.scrollTo = jest.fn() as unknown as typeof window.scrollTo;
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('App', () => {
  it('shows the loading state and then renders events grouped by day', async () => {
    installFetchMock();
    render(<App />);

    expect(screen.getByText('BE ON EDGE IS COMING')).toBeInTheDocument();

    expect(await screen.findByRole('heading', { level: 3, name: 'Формула 1.' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: 'Индикар.' })).toBeInTheDocument();
    expect(screen.getByText('14:00')).toBeInTheDocument();
    expect(screen.queryByText('BE ON EDGE IS COMING')).not.toBeInTheDocument();
  });

  it('switches to the by-day view with a day strip and back via the bottom navigation', async () => {
    installFetchMock();
    render(<App />);
    await screen.findByRole('heading', { level: 3, name: 'Формула 1.' });

    fireEvent.click(screen.getByRole('radio', { name: 'По дням' }));

    expect(await screen.findByRole('group', { name: 'Дни расписания' })).toBeInTheDocument();
    const dayButtons = within(screen.getByRole('group', { name: 'Дни расписания' })).getAllByRole('button');
    expect(dayButtons).toHaveLength(2);
    expect(dayButtons[0]).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(dayButtons[1]);
    expect(await screen.findByRole('heading', { level: 3, name: 'Индикар.' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { level: 3, name: 'Формула 1.' })).not.toBeInTheDocument();

    const nav = screen.getByRole('navigation', { name: 'Основная навигация' });
    fireEvent.click(within(nav).getByRole('button', { name: 'Все дни' }));
    expect(await screen.findByRole('heading', { level: 3, name: 'Формула 1.' })).toBeInTheDocument();
  });

  it('narrows the schedule through the filter panel and removes the active chip', async () => {
    installFetchMock();
    render(<App />);
    await screen.findByRole('heading', { level: 3, name: 'Формула 1.' });

    const header = screen.getByRole('banner');
    fireEvent.click(within(header).getByRole('button', { name: 'Фильтры' }));

    const dialog = screen.getByRole('dialog', { name: 'Фильтры' });
    fireEvent.click(within(dialog).getByRole('checkbox', { name: /^Индикар/ }));
    fireEvent.click(within(dialog).getByRole('button', { name: 'Показать 1 событие' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(screen.getByRole('heading', { level: 3, name: 'Формула 1.' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { level: 3, name: 'Индикар.' })).not.toBeInTheDocument();

    const chip = screen.getByRole('button', { name: 'Убрать фильтр: Формула 1' });
    fireEvent.click(chip);

    expect(await screen.findByRole('heading', { level: 3, name: 'Индикар.' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Убрать фильтр: Формула 1' })).not.toBeInTheDocument();
  });

  it('treats an emptied category as no restriction and blocks applying an empty selection', async () => {
    installFetchMock();
    render(<App />);
    await screen.findByRole('heading', { level: 3, name: 'Формула 1.' });

    const header = screen.getByRole('banner');
    fireEvent.click(within(header).getByRole('button', { name: 'Фильтры' }));
    const dialog = screen.getByRole('dialog', { name: 'Фильтры' });

    fireEvent.click(within(dialog).getByRole('checkbox', { name: 'Все серии' }));
    expect(within(dialog).getByText('Ничего не выбрано')).toBeInTheDocument();
    expect(within(dialog).getByRole('button', { name: 'Показать 2 события' })).toBeEnabled();

    fireEvent.click(within(dialog).getByRole('tab', { name: 'Дни' }));
    fireEvent.click(within(dialog).getByRole('checkbox', { name: 'Все дни' }));
    fireEvent.click(within(dialog).getByRole('tab', { name: 'Трассы' }));
    fireEvent.click(within(dialog).getByRole('checkbox', { name: 'Все трассы' }));
    fireEvent.click(within(dialog).getByRole('tab', { name: 'Комментаторы' }));
    fireEvent.click(within(dialog).getByRole('checkbox', { name: 'Все комментаторы' }));

    expect(within(dialog).getByRole('button', { name: 'Показать' })).toBeDisabled();
  });

  it('changes theme, time zone and scale in the settings sheet and persists them', async () => {
    installFetchMock();
    render(<App />);
    await screen.findByRole('heading', { level: 3, name: 'Формула 1.' });

    const nav = screen.getByRole('navigation', { name: 'Основная навигация' });
    fireEvent.click(within(nav).getByRole('button', { name: 'Настройки' }));

    const dialog = screen.getByRole('dialog', { name: 'Настройки расписания' });
    fireEvent.click(within(dialog).getByRole('radio', { name: 'Светлая тема' }));
    fireEvent.click(within(dialog).getByRole('radio', { name: 'Мой часовой пояс' }));
    fireEvent.click(within(dialog).getByRole('button', { name: /Уменьшить масштаб/ }));

    await waitFor(() => {
      expect(document.documentElement.dataset.theme).toBe('light');
    });

    const stored = JSON.parse(localStorage.getItem(PREFERENCES_STORAGE_KEY) as string);
    expect(stored).toMatchObject({
      isLightTheme: true,
      useLocalTime: true,
      contentScale: 0.95,
    });

    fireEvent.keyDown(document, { key: 'Escape' });
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(screen.getByRole('button', { name: /Сбросить масштаб до 100%\. Текущий: 95%/ })).toBeInTheDocument();
  });

  it('shows an error with a retry that reloads the schedule', async () => {
    let shouldFail = true;
    const fetchMock = jest.fn((input: RequestInfo | URL) => {
      const url = String(input);
      if (url === CSV_URL && shouldFail) {
        return Promise.reject(new Error('Сеть недоступна'));
      }
      if (url === CSV_URL) return jsonResponse(scheduleCsv);
      if (url === COMMENTATOR_SCHEDULE_CSV_URL) return jsonResponse(commentatorCsv);
      if (url === WEATHER_CACHE_URL) return jsonResponse(JSON.stringify({ events: [] }));
      return Promise.resolve({ ok: false, text: () => Promise.resolve('') } as Response);
    });
    global.fetch = fetchMock as unknown as typeof fetch;

    render(<App />);
    expect(await screen.findByText('Сеть недоступна')).toBeInTheDocument();

    shouldFail = false;
    fireEvent.click(screen.getByRole('button', { name: 'Повторить' }));
    expect(await screen.findByRole('heading', { level: 3, name: 'Формула 1.' })).toBeInTheDocument();
  });
});
