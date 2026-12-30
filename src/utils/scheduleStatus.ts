import { ScheduleItem } from '../types/schedule';
import { parseBooleanFlag } from './flagUtils';

export const isScheduleFlagTrue = (value?: string): boolean => {
  const normalized = value?.trim() || '';
  return parseBooleanFlag(normalized) || normalized.toLowerCase() === 'истина';
};

export const isScheduleItemEnded = (item: Pick<ScheduleItem, 'Ended'>): boolean =>
  isScheduleFlagTrue(item.Ended);

export const isScheduleItemCancelled = (item: Pick<ScheduleItem, 'Ended' | 'Cancel'>): boolean =>
  isScheduleFlagTrue(item.Cancel) && !isScheduleItemEnded(item);

export const isScheduleItemHiddenByStatus = (
  item: Pick<ScheduleItem, 'Ended' | 'Cancel'>
): boolean => isScheduleItemEnded(item) || isScheduleFlagTrue(item.Cancel);

export const isScheduleItemLive = (item: Pick<ScheduleItem, 'Live' | 'Ended'>): boolean =>
  isScheduleFlagTrue(item.Live) && !isScheduleItemEnded(item);

export const getHiddenEventsLabel = (hasEndedEvents: boolean, hasCancelledEvents: boolean): string =>
  hasEndedEvents && hasCancelledEvents
    ? 'завершённые и отменённые'
    : hasCancelledEvents
      ? 'отменённые'
      : 'завершённые';

export const getHiddenEventsToggleLabel = (
  hasEndedEvents: boolean,
  hasCancelledEvents: boolean,
  areEventsShown: boolean,
  hiddenCount = 0
): string => {
  const countSuffix = hiddenCount > 0 ? ` (${hiddenCount})` : '';
  return `${areEventsShown ? 'Скрыть' : 'Показать'} ${getHiddenEventsLabel(
    hasEndedEvents,
    hasCancelledEvents
  )}${countSuffix}`;
};
