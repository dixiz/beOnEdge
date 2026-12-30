import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import FilterPanel from './FilterPanel';
import { ScheduleFilters } from '../utils/scheduleFilters';
import { ScheduleItem } from '../types/schedule';

const lists: ScheduleFilters = {
  series: ['Формула 1', 'Индикар', 'WEC'],
  days: ['29.12.26', '30.12.26'],
  tracks: ['Монако', 'Индианаполис'],
  commentators: ['Иванов', 'Петров', 'Оригинальная дорожка'],
};

const makeItem = (overrides: Partial<ScheduleItem>): ScheduleItem => ({
  date: '29.12.26',
  day: 'вторник',
  time: '14:00',
  championship: 'Формула 1',
  place: 'Монако',
  session: 'Гонка',
  ...overrides,
});

const previewItems: ScheduleItem[] = [
  makeItem({ Commentator1: 'Иванов' }),
  makeItem({ championship: 'Индикар', place: 'Индианаполис', date: '30.12.26', Commentator1: 'Петров' }),
  makeItem({ championship: 'WEC' }),
];

const renderPanel = (overrides: Partial<React.ComponentProps<typeof FilterPanel>> = {}) => {
  const props = {
    isLightTheme: false,
    lists,
    appliedFilters: lists,
    previewItems,
    onApply: jest.fn(),
    onReset: jest.fn(),
    onClose: jest.fn(),
    ...overrides,
  };
  render(<FilterPanel {...props} />);
  return props;
};

describe('FilterPanel', () => {
  it('shows every value as selected when no filter is narrowed', () => {
    renderPanel();

    expect(screen.getByRole('dialog', { name: 'Фильтры' })).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: 'Все серии' })).toBeChecked();
    expect(screen.getByRole('checkbox', { name: /^Формула 1/ })).toBeChecked();
    expect(screen.getByRole('checkbox', { name: /^Индикар/ })).toBeChecked();
    expect(screen.getByRole('checkbox', { name: /^WEC/ })).toBeChecked();
    expect(screen.getByText('Выбраны все · 3')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Показать 3 события' })).toBeEnabled();
  });

  it('toggles a value, updates the counter and preview, and applies the selection', () => {
    const { onApply } = renderPanel();

    fireEvent.click(screen.getByRole('checkbox', { name: /^Индикар/ }));

    expect(screen.getByText('Выбрано 2 из 3')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Показать 2 события' })).toBeEnabled();

    fireEvent.click(screen.getByRole('button', { name: 'Показать 2 события' }));
    expect(onApply).toHaveBeenCalledWith({
      series: ['Формула 1', 'WEC'],
      days: lists.days,
      tracks: lists.tracks,
      commentators: lists.commentators,
    });
  });

  it('unchecks the whole category when "Все" is clicked and re-checks it on a second click', () => {
    renderPanel();

    expect(screen.getByRole('checkbox', { name: 'Все серии' })).toBeChecked();

    fireEvent.click(screen.getByRole('checkbox', { name: 'Все серии' }));
    expect(screen.getByRole('checkbox', { name: 'Все серии' })).not.toBeChecked();
    expect(screen.getByRole('checkbox', { name: /^Формула 1/ })).not.toBeChecked();
    expect(screen.getByRole('checkbox', { name: /^Индикар/ })).not.toBeChecked();
    expect(screen.getByRole('checkbox', { name: /^WEC/ })).not.toBeChecked();
    expect(screen.getByText('Ничего не выбрано')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Показать 3 события' })).toBeEnabled();

    fireEvent.click(screen.getByRole('checkbox', { name: 'Все серии' }));
    expect(screen.getByRole('checkbox', { name: 'Все серии' })).toBeChecked();
    expect(screen.getByText('Выбраны все · 3')).toBeInTheDocument();
  });

  it('does not check "Все" automatically when the last value is unchecked', () => {
    renderPanel();

    fireEvent.click(screen.getByRole('checkbox', { name: /^Индикар/ }));
    fireEvent.click(screen.getByRole('checkbox', { name: /^Формула 1/ }));
    expect(screen.getByRole('checkbox', { name: 'Все серии' })).not.toBeChecked();
    expect(screen.getByRole('checkbox', { name: /^WEC/ })).toBeChecked();

    fireEvent.click(screen.getByRole('checkbox', { name: /^WEC/ }));
    expect(screen.getByRole('checkbox', { name: 'Все серии' })).not.toBeChecked();
    expect(screen.getByText('Ничего не выбрано')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Показать 3 события' })).toBeEnabled();
  });

  it('keeps "Показать" visible but disabled when no category has a selection', () => {
    renderPanel();

    fireEvent.click(screen.getByRole('checkbox', { name: 'Все серии' }));
    fireEvent.click(screen.getByRole('tab', { name: 'Дни' }));
    fireEvent.click(screen.getByRole('checkbox', { name: 'Все дни' }));
    fireEvent.click(screen.getByRole('tab', { name: 'Трассы' }));
    fireEvent.click(screen.getByRole('checkbox', { name: 'Все трассы' }));
    fireEvent.click(screen.getByRole('tab', { name: 'Комментаторы' }));
    fireEvent.click(screen.getByRole('checkbox', { name: 'Все комментаторы' }));

    const apply = screen.getByRole('button', { name: 'Показать' });
    expect(apply).toBeInTheDocument();
    expect(apply).toBeDisabled();
    expect(screen.getByRole('status')).toHaveTextContent('Выберите хотя бы одно значение');
  });

  it('opens a previously applied narrowed selection correctly', () => {
    renderPanel({ appliedFilters: { ...lists, series: ['Формула 1'] } });

    expect(screen.getByRole('checkbox', { name: 'Все серии' })).not.toBeChecked();
    expect(screen.getByRole('checkbox', { name: /^Формула 1/ })).toBeChecked();
    expect(screen.getByRole('checkbox', { name: /^WEC/ })).not.toBeChecked();
    expect(screen.getByText('Выбрано 1 из 3')).toBeInTheDocument();
  });

  it('switches categories and formats day labels', () => {
    renderPanel();

    fireEvent.click(screen.getByRole('tab', { name: 'Дни' }));
    expect(screen.getByRole('checkbox', { name: 'Все дни' })).toBeChecked();
    expect(screen.getByText(/29\.12\.26, вторник/)).toBeInTheDocument();
    expect(screen.getByText(/30\.12\.26, среда/)).toBeInTheDocument();
  });

  it('disables applying when the combination yields no events', () => {
    renderPanel();

    fireEvent.click(screen.getByRole('checkbox', { name: /^Индикар/ }));
    fireEvent.click(screen.getByRole('checkbox', { name: /^WEC/ }));

    fireEvent.click(screen.getByRole('tab', { name: 'Трассы' }));
    fireEvent.click(screen.getByRole('checkbox', { name: 'Монако' }));

    expect(screen.getByRole('button', { name: 'Ничего не найдено' })).toBeDisabled();
    expect(screen.getByRole('status')).toHaveTextContent('Под выбранные фильтры ничего не попадает');
  });

  it('filters long lists with search', () => {
    const manyTracks = Array.from({ length: 10 }, (_, index) => `Трасса ${index + 1}`);
    renderPanel({
      lists: { ...lists, tracks: manyTracks },
      appliedFilters: { ...lists, tracks: manyTracks },
    });

    fireEvent.click(screen.getByRole('tab', { name: 'Трассы' }));
    const search = screen.getByPlaceholderText('Поиск по трассам');
    fireEvent.change(search, { target: { value: 'Трасса 9' } });

    const list = screen.getByRole('tabpanel');
    expect(within(list).getByText('Трасса 9')).toBeInTheDocument();
    expect(within(list).queryByText('Трасса 1')).not.toBeInTheDocument();
    expect(within(list).getByText(/Ничего не найдено|Трасса 9/)).toBeInTheDocument();
  });

  it('resets, closes and handles Escape', () => {
    const { onReset, onClose } = renderPanel();

    fireEvent.click(screen.getByRole('button', { name: 'Сбросить' }));
    expect(onReset).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
