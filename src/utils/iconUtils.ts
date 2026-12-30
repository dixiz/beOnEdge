import { ScheduleItem } from '../types/schedule';
import { parseBooleanFlag } from './flagUtils';

function getChannelNumbers(item: ScheduleItem): number[] {
  return [
    parseBooleanFlag(item.Channel0) && 1,
    parseBooleanFlag(item.Channel1) && 2,
    parseBooleanFlag(item.Channel2) && 3
  ].filter((num): num is number => typeof num === 'number');
}

/**
 * Формирует массив номеров для иконок телеграмма из ScheduleItem
 */
export function getTgNumbers(item: ScheduleItem): number[] {
  return getChannelNumbers(item);
}

/**
 * Формирует массив номеров для иконок телевизора из ScheduleItem
 */
export function getBcuNumbers(item: ScheduleItem): number[] {
  return getChannelNumbers(item);
}

