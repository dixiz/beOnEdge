import { ScheduleItem } from '../types/schedule';
import {
  filterSchedule,
  isFilterNarrowed,
  normalizeSelection,
  removeFilterValue,
  ScheduleFilters,
  toggleAllValues,
  toggleFilterValue,
} from './scheduleFilters';

const makeItem = (overrides: Partial<ScheduleItem> = {}): ScheduleItem => ({
  date: '29.12.26',
  day: 'вторник',
  time: '14:00',
  championship: 'Формула 1',
  place: 'Монако',
  session: 'Гонка',
  ...overrides,
});

const lists: ScheduleFilters = {
  series: ['Формула 1', 'Индикар', 'WEC'],
  days: ['29.12.26', '30.12.26'],
  tracks: ['Монако', 'Индианаполис'],
  commentators: ['Иванов', 'Петров', 'Оригинальная дорожка'],
};

describe('normalizeSelection', () => {
  it('treats an empty selection as "all"', () => {
    expect(normalizeSelection([], lists.series)).toEqual(lists.series);
  });

  it('returns all values when selection covers the whole list', () => {
    expect(normalizeSelection(['WEC', 'Формула 1', 'Индикар'], lists.series)).toEqual(lists.series);
  });

  it('keeps a subset in the order of the full list', () => {
    expect(normalizeSelection(['WEC', 'Формула 1'], lists.series)).toEqual(['Формула 1', 'WEC']);
  });
});

describe('toggleFilterValue', () => {
  it('removes a value from the full selection, producing a subset', () => {
    expect(toggleFilterValue(lists.series, lists.series, 'Индикар')).toEqual(['Формула 1', 'WEC']);
  });

  it('adds the missing value and returns the full list', () => {
    expect(toggleFilterValue(['Формула 1', 'WEC'], lists.series, 'Индикар')).toEqual(lists.series);
  });

  it('leaves an empty selection when the last selected value is unchecked', () => {
    expect(toggleFilterValue(['WEC'], lists.series, 'WEC')).toEqual([]);
  });

  it('selects a single value from an empty selection', () => {
    expect(toggleFilterValue([], lists.series, 'WEC')).toEqual(['WEC']);
  });

  it('does not mutate the input array', () => {
    const current = ['Формула 1', 'WEC'];
    const snapshot = [...current];
    toggleFilterValue(current, lists.series, 'Индикар');
    expect(current).toEqual(snapshot);
  });
});

describe('toggleAllValues', () => {
  it('unchecks every value when the whole list is selected', () => {
    expect(toggleAllValues(lists.series, lists.series)).toEqual([]);
  });

  it('selects every value when the selection is empty', () => {
    expect(toggleAllValues([], lists.series)).toEqual(lists.series);
  });

  it('selects every value from a partial selection', () => {
    expect(toggleAllValues(['WEC'], lists.series)).toEqual(lists.series);
  });

  it('does not mutate the input array', () => {
    const current = [...lists.series];
    toggleAllValues(current, lists.series);
    expect(current).toEqual(lists.series);
  });
});

describe('isFilterNarrowed', () => {
  it('is false for all or empty selections', () => {
    expect(isFilterNarrowed(lists.series, lists.series)).toBe(false);
    expect(isFilterNarrowed([], lists.series)).toBe(false);
  });

  it('is true only for a partial selection', () => {
    expect(isFilterNarrowed(['WEC'], lists.series)).toBe(true);
  });
});

describe('removeFilterValue', () => {
  it('removes one value from a narrowed selection', () => {
    expect(removeFilterValue(['Формула 1', 'WEC'], lists.series, 'WEC')).toEqual(['Формула 1']);
  });

  it('returns an empty selection when the last narrowed value is removed', () => {
    expect(removeFilterValue(['WEC'], lists.series, 'WEC')).toEqual([]);
  });

  it('keeps an empty selection empty', () => {
    expect(removeFilterValue([], lists.series, 'WEC')).toEqual([]);
  });
});

describe('filterSchedule', () => {
  const items: ScheduleItem[] = [
    makeItem(),
    makeItem({ championship: 'Индикар', place: 'Индианаполис', date: '30.12.26', Commentator1: 'Иванов' }),
    makeItem({ championship: 'WEC', place: 'Монако', Commentator2: 'Петров' }),
  ];

  it('returns everything when no filter is narrowed', () => {
    expect(filterSchedule(items, lists, lists)).toHaveLength(3);
    expect(filterSchedule(items, { series: [], days: [], tracks: [], commentators: [] }, lists)).toHaveLength(3);
  });

  it('filters by series', () => {
    const result = filterSchedule(items, { ...lists, series: ['WEC'] }, lists);
    expect(result.map(item => item.championship)).toEqual(['WEC']);
  });

  it('filters by day', () => {
    const result = filterSchedule(items, { ...lists, days: ['30.12.26'] }, lists);
    expect(result).toHaveLength(1);
    expect(result[0].place).toBe('Индианаполис');
  });

  it('filters by track and requires a non-empty place for narrowed track selection', () => {
    const withEmptyPlace = [...items, makeItem({ championship: 'WEC', place: '' })];
    const result = filterSchedule(withEmptyPlace, { ...lists, tracks: ['Индианаполис'] }, lists);
    expect(result).toHaveLength(1);
    expect(result[0].place).toBe('Индианаполис');
  });

  it('filters by commentators using OR and the fallback for events without commentators', () => {
    const withoutCommentators = [...items, makeItem({ championship: 'WEC' })];
    const byIvanov = filterSchedule(withoutCommentators, { ...lists, commentators: ['Иванов'] }, lists);
    expect(byIvanov).toHaveLength(1);

    const original = filterSchedule(
      withoutCommentators,
      { ...lists, commentators: ['Оригинальная дорожка'] },
      lists
    );
    expect(original).toHaveLength(2);
    expect(original.every(item => !item.Commentator1 && !item.Commentator2)).toBe(true);
  });

  it('combines all categories with AND', () => {
    const result = filterSchedule(
      items,
      { series: ['Формула 1', 'WEC'], days: ['29.12.26'], tracks: ['Монако'], commentators: ['Петров'] },
      lists
    );
    expect(result).toHaveLength(1);
    expect(result[0].championship).toBe('WEC');
  });

  it('does not mutate the source array', () => {
    const snapshot = [...items];
    filterSchedule(items, { ...lists, series: ['WEC'] }, lists);
    expect(items).toEqual(snapshot);
  });
});
