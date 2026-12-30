import { ScheduleItem } from '../types/schedule';

export const ORIGINAL_COMMENTARY = 'Оригинальная дорожка';

export type FilterKey = 'series' | 'days' | 'tracks' | 'commentators';

export type ScheduleFilters = Record<FilterKey, string[]>;

export type FilterableScheduleItem = Pick<
  ScheduleItem,
  'championship' | 'date' | 'place' | 'Commentator1' | 'Commentator2'
>;

export const FILTER_KEYS: FilterKey[] = ['series', 'days', 'tracks', 'commentators'];

/**
 * A category is narrowed only when some, but not all, of its values are selected.
 * Both an empty selection and the full list mean "no restriction".
 */
export const isFilterNarrowed = (selected: string[], all: string[]): boolean =>
  selected.length > 0 && selected.length < all.length;

/** Canonical display selection: an empty selection means "all" and is shown as the full list. */
export const normalizeSelection = (selected: string[], all: string[]): string[] => {
  if (selected.length === 0 || selected.length >= all.length) return [...all];
  const lookup = new Set(selected);
  return all.filter(value => lookup.has(value));
};

/**
 * Toggles a single value. Unchecking the last selected value leaves the
 * category empty, which means "no restriction"; it is not snapped back to "all".
 */
export const toggleFilterValue = (current: string[], all: string[], value: string): string[] => {
  const selected = new Set(current);
  if (selected.has(value)) {
    return all.filter(item => item !== value && selected.has(item));
  }
  return all.filter(item => item === value || selected.has(item));
};

/** The "All" checkbox: checked when every value is selected. Clicking it toggles all / none. */
export const toggleAllValues = (current: string[], all: string[]): string[] => {
  if (all.length > 0 && current.length >= all.length) return [];
  return [...all];
};

export const normalizeFilters = (
  filters: ScheduleFilters,
  lists: ScheduleFilters
): ScheduleFilters => ({
  series: normalizeSelection(filters.series, lists.series),
  days: normalizeSelection(filters.days, lists.days),
  tracks: normalizeSelection(filters.tracks, lists.tracks),
  commentators: normalizeSelection(filters.commentators, lists.commentators),
});

/** Removes a value from a narrowed selection. The last removed value leaves the category empty. */
export const removeFilterValue = (current: string[], _all: string[], value: string): string[] =>
  current.filter(item => item !== value);

export const matchesScheduleFilters = (
  item: FilterableScheduleItem,
  filters: ScheduleFilters,
  lists: ScheduleFilters
): boolean => {
  const seriesSet = new Set(filters.series.length === 0 ? lists.series : filters.series);
  const daysSet = new Set(filters.days.length === 0 ? lists.days : filters.days);
  const trackNoFilter = filters.tracks.length === 0 || filters.tracks.length === lists.tracks.length;
  const commentatorsNoFilter =
    filters.commentators.length === 0 || filters.commentators.length === lists.commentators.length;
  const tracksSet = new Set(filters.tracks.length === 0 ? lists.tracks : filters.tracks);
  const commentatorsSet = new Set(
    filters.commentators.length === 0 ? lists.commentators : filters.commentators
  );

  const matchSeries = seriesSet.has(item.championship);
  const matchDay = daysSet.has(item.date);
  const matchTrack = trackNoFilter ? true : Boolean(item.place && tracksSet.has(item.place));
  const hasComm1 = Boolean(item.Commentator1);
  const hasComm2 = Boolean(item.Commentator2);
  const matchCommentator =
    commentatorsNoFilter ||
    (hasComm1 && commentatorsSet.has(item.Commentator1 as string)) ||
    (hasComm2 && commentatorsSet.has(item.Commentator2 as string)) ||
    (!hasComm1 && !hasComm2 && commentatorsSet.has(ORIGINAL_COMMENTARY));

  return matchSeries && matchDay && matchTrack && matchCommentator;
};

export const filterSchedule = <T extends FilterableScheduleItem>(
  items: T[],
  filters: ScheduleFilters,
  lists: ScheduleFilters
): T[] => items.filter(item => matchesScheduleFilters(item, filters, lists));
