import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import WeatherBadge from './WeatherBadge';
import { WeatherForecastPoint } from '../types/weather';

const makePoint = (overrides: Partial<WeatherForecastPoint> = {}): WeatherForecastPoint => ({
  forecast_time_msk: '2026-12-29T18:00:00+03:00',
  forecast_time_local: '2026-12-29T09:00:00-06:00',
  temperature_2m: 1.7,
  relative_humidity_2m: 78,
  precipitation: 0,
  wind_speed_10m: 1.1,
  weather_code: 0,
  ...overrides,
});

const openDialog = (): HTMLElement => {
  fireEvent.click(screen.getByRole('button', { name: /^Прогноз погоды/ }));
  return screen.getByRole('dialog', { name: 'Прогноз погоды' });
};

describe('WeatherBadge', () => {
  it('shows the start forecast on the card button and opens the forecast dialog', () => {
    render(
      <WeatherBadge
        forecast={[makePoint()]}
        eventName="Талса Шутаут"
        eventDetails="Финал · Талса"
      />
    );

    const button = screen.getByRole('button', {
      name: 'Прогноз погоды. На старт: Ясно, 2 градусов. Открыть полный прогноз',
    });
    expect(button).toHaveTextContent('2°');
    expect(button).toHaveTextContent('Ясно');
    expect(button).toHaveTextContent('Прогноз');

    const dialog = openDialog();
    expect(within(dialog).getByText('Талса Шутаут')).toBeInTheDocument();
    expect(within(dialog).getByText('Финал · Талса')).toBeInTheDocument();
    expect(within(dialog).getByText('МСК')).toBeInTheDocument();
    expect(within(dialog).getByText('на трассе')).toBeInTheDocument();
    expect(within(dialog).getByText('18:00')).toBeInTheDocument();
    expect(within(dialog).getByText('09:00')).toBeInTheDocument();
    expect(within(dialog).getByText('Старт')).toBeInTheDocument();
    expect(within(dialog).getByText('Ясно')).toBeInTheDocument();
    expect(
      within(dialog).getByText('2°C · ветер 1 км/ч · осадки 0 мм · влажность 78%')
    ).toBeInTheDocument();
  });

  it('sorts points by Moscow time and groups them by date', () => {
    const later = makePoint({
      forecast_time_msk: '2026-12-30T01:00:00+03:00',
      forecast_time_local: '2026-12-29T16:00:00-06:00',
      temperature_2m: -4.4,
      weather_code: 73,
    });
    const earlier = makePoint();

    render(<WeatherBadge forecast={[later, earlier]} eventName="Талса Шутаут" />);
    const dialog = openDialog();

    const timeValues = Array.from(
      dialog.querySelectorAll('.weather-panel__time .weather-panel__time-value')
    ).map(element => element.textContent);
    expect(timeValues).toEqual(['18:00', '01:00']);

    const groupDates = Array.from(dialog.querySelectorAll('.weather-panel__date')).map(
      element => element.textContent
    );
    expect(groupDates).toEqual(['29.12', '30.12']);

    expect(within(dialog).getByText('09:00')).toBeInTheDocument();
    expect(within(dialog).getByText('29.12 16:00')).toBeInTheDocument();
    expect(within(dialog).getByText('-4°C · ветер 1 км/ч · осадки 0 мм · влажность 78%')).toBeInTheDocument();
  });

  it('marks only the first point as the start row', () => {
    render(
      <WeatherBadge
        forecast={[
          makePoint(),
          makePoint({
            forecast_time_msk: '2026-12-29T18:30:00+03:00',
            forecast_time_local: '2026-12-29T09:30:00-06:00',
          }),
        ]}
        eventName="Талса Шутаут"
      />
    );

    const dialog = openDialog();
    expect(within(dialog).getAllByText('Старт')).toHaveLength(1);
  });

  it('closes the dialog without losing the card button', () => {
    render(<WeatherBadge forecast={[makePoint()]} eventName="Талса Шутаут" />);
    const dialog = openDialog();

    fireEvent.click(within(dialog).getByRole('button', { name: 'Закрыть' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    const button = screen.getByRole('button', { name: /^Прогноз погоды/ });
    fireEvent.click(button);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('renders nothing when there are no forecast points', () => {
    const { container } = render(<WeatherBadge forecast={[]} eventName="Талса Шутаут" />);
    expect(container).toBeEmptyDOMElement();
  });
});
