import { parseCSV } from './csvParser';

describe('parseCSV', () => {
  it('maps shared channel columns and ignores column 3', () => {
    const csv = [
      'Date,Start,Championship,Stage,Place,Session,PC,0,1,2,3,Rutube',
      '22.12.26,19:00,КАРТ-1997,3-й этап,Лонг-Бич,Гонка,TRUE,TRUE,FALSE,1,TRUE,https://rutube.ru/video/example/'
    ].join('\n');

    const [item] = parseCSV(csv);

    expect(item).toMatchObject({
      date: '22.12.26',
      time: '19:00',
      championship: 'КАРТ-1997',
      stage: '3-й этап',
      place: 'Лонг-Бич',
      session: 'Гонка',
      PC: 'TRUE',
      Channel0: 'TRUE',
      Channel1: 'FALSE',
      Channel2: '1',
      RuTube: 'https://rutube.ru/video/example/'
    });
    expect(item).not.toHaveProperty('Channel3');
  });
});
