import { parseForecastTime } from './weatherUtils';

describe('parseForecastTime', () => {
  it('parses ISO timestamps without shifting the timezone', () => {
    expect(parseForecastTime('2026-12-29T18:00:00+03:00')).toEqual({ date: '29.12', time: '18:00' });
    expect(parseForecastTime('2026-12-29T09:30:00-06:00')).toEqual({ date: '29.12', time: '09:30' });
  });

  it('parses midnight timestamps as 00:00', () => {
    expect(parseForecastTime('2026-12-30T00:00:00+03:00')).toEqual({ date: '30.12', time: '00:00' });
  });

  it('falls back to the raw value for unparseable input', () => {
    expect(parseForecastTime('не время')).toEqual({ date: '', time: 'не время' });
  });
});
