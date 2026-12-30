import { ScheduleItem } from '../types/schedule';
import { getBcuNumbers, getTgNumbers } from './iconUtils';

const baseItem: ScheduleItem = {
  date: '22.12.26',
  day: 'вторник',
  time: '19:00',
  championship: 'КАРТ-1997',
  place: 'Лонг-Бич',
  session: 'Гонка'
};

describe('channel icons', () => {
  it('uses each shared channel flag for the matching Telegram and BCU icons', () => {
    const item: ScheduleItem = {
      ...baseItem,
      Channel0: 'TRUE',
      Channel1: 'FALSE',
      Channel2: '1'
    };

    expect(getTgNumbers(item)).toEqual([1, 3]);
    expect(getBcuNumbers(item)).toEqual([1, 3]);
  });

  it('supports the second channel independently', () => {
    const item: ScheduleItem = {
      ...baseItem,
      Channel1: '✓'
    };

    expect(getTgNumbers(item)).toEqual([2]);
    expect(getBcuNumbers(item)).toEqual([2]);
  });
});
