import React, { useCallback, useMemo, useState } from 'react';
import { WeatherForecastPoint } from '../types/weather';
import {
  ParsedForecastTime,
  formatWeatherDetails,
  formatWeatherTooltip,
  getWeatherDescription,
  parseForecastTime,
} from '../utils/weatherUtils';
import Modal from './ui/Modal';
import './WeatherBadge.css';

type WeatherBadgeProps = {
  forecast: WeatherForecastPoint[];
  isLightTheme?: boolean;
  eventName: string;
  eventDetails?: string;
};

type WeatherIconProps = {
  code: number;
};

const WeatherIcon: React.FC<WeatherIconProps> = ({ code }) => {
  if (code === 0) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" className="weather-icon">
        <circle cx="12" cy="12" r="5" fill="var(--weather-sun)" />
        <g stroke="var(--weather-sun)" strokeWidth="1.6" strokeLinecap="round">
          <line x1="12" y1="2.5" x2="12" y2="5" />
          <line x1="12" y1="19" x2="12" y2="21.5" />
          <line x1="2.5" y1="12" x2="5" y2="12" />
          <line x1="19" y1="12" x2="21.5" y2="12" />
          <line x1="5.2" y1="5.2" x2="6.9" y2="6.9" />
          <line x1="17.1" y1="17.1" x2="18.8" y2="18.8" />
          <line x1="5.2" y1="18.8" x2="6.9" y2="17.1" />
          <line x1="17.1" y1="6.9" x2="18.8" y2="5.2" />
        </g>
      </svg>
    );
  }

  if (code === 1 || code === 2) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" className="weather-icon">
        <circle cx="8" cy="8" r="4.2" fill="var(--weather-sun)" />
        <g stroke="var(--weather-sun)" strokeWidth="1.4" strokeLinecap="round">
          <line x1="8" y1="1.8" x2="8" y2="3.8" />
          <line x1="8" y1="12.2" x2="8" y2="14.2" />
          <line x1="1.8" y1="8" x2="3.8" y2="8" />
          <line x1="12.2" y1="8" x2="14.2" y2="8" />
          <line x1="3.6" y1="3.6" x2="5" y2="5" />
          <line x1="11" y1="11" x2="12.4" y2="12.4" />
          <line x1="3.6" y1="12.4" x2="5" y2="11" />
          <line x1="11" y1="5" x2="12.4" y2="3.6" />
        </g>
        <path
          d="M8.5 18h8.4a3.8 3.8 0 0 0 .3-7.6 4.9 4.9 0 0 0-9.2 1.8A3 3 0 0 0 8.5 18Z"
          fill="var(--weather-cloud)"
          stroke="var(--weather-cloud-line)"
          strokeWidth="1.2"
        />
      </svg>
    );
  }

  if (code === 3 || code === 45 || code === 48) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" className="weather-icon">
        <path
          d="M6.5 17h10.8a4.8 4.8 0 0 0 .5-9.6 6.2 6.2 0 0 0-11.6 2.3A3.8 3.8 0 0 0 6.5 17Z"
          fill="var(--weather-cloud)"
          stroke="var(--weather-cloud-line)"
          strokeWidth="1.2"
        />
        {(code === 45 || code === 48) && (
          <g stroke="var(--weather-cloud-line)" strokeWidth="1.2" strokeLinecap="round" opacity="0.85">
            <line x1="5" y1="19.5" x2="9" y2="19.5" />
            <line x1="11" y1="19.5" x2="15" y2="19.5" />
            <line x1="17" y1="19.5" x2="19" y2="19.5" />
          </g>
        )}
      </svg>
    );
  }

  if (code >= 51 && code <= 57) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" className="weather-icon">
        <path
          d="M6.6 14.2h10.2a4.4 4.4 0 0 0 .4-8.8A5.8 5.8 0 0 0 6.4 7.6 3.6 3.6 0 0 0 6.6 14.2Z"
          fill="var(--weather-cloud)"
          stroke="var(--weather-cloud-line)"
          strokeWidth="1.15"
        />
        <g fill="var(--weather-rain)" opacity="0.9">
          <circle cx="8" cy="17.2" r="0.75" />
          <circle cx="12" cy="18.6" r="0.75" />
          <circle cx="16" cy="17.2" r="0.75" />
          <circle cx="10" cy="20.2" r="0.6" />
          <circle cx="14" cy="20.2" r="0.6" />
        </g>
      </svg>
    );
  }

  if ((code >= 71 && code <= 77) || (code >= 85 && code <= 86)) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" className="weather-icon">
        <path
          d="M6.5 14.5h10.8a4.8 4.8 0 0 0 .5-9.6 6.2 6.2 0 0 0-11.6 2.3A3.8 3.8 0 0 0 6.5 14.5Z"
          fill="var(--weather-cloud)"
          stroke="var(--weather-cloud-line)"
          strokeWidth="1.2"
        />
        <g fill="var(--weather-snow)">
          <circle cx="8" cy="19" r="1" />
          <circle cx="12" cy="20" r="1" />
          <circle cx="16" cy="19" r="1" />
          <circle cx="10" cy="17.5" r="0.8" />
          <circle cx="14" cy="17.5" r="0.8" />
        </g>
      </svg>
    );
  }

  if (code >= 80 && code <= 82) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" className="weather-icon">
        <path
          d="M5.2 13.4h12.6a5.3 5.3 0 0 0 .4-10.6A6.9 6.9 0 0 0 5.3 5.5 4.4 4.4 0 0 0 5.2 13.4Z"
          fill="var(--weather-gloomy)"
          stroke="var(--weather-gloomy-line)"
          strokeWidth="1.25"
        />
        <g stroke="var(--weather-rain)" strokeWidth="2.2" strokeLinecap="round">
          <line x1="6.8" y1="15.2" x2="5.4" y2="20.8" />
          <line x1="10" y1="14.8" x2="8.5" y2="21.3" />
          <line x1="13.3" y1="14.8" x2="11.8" y2="21.3" />
          <line x1="16.6" y1="15.2" x2="15.2" y2="20.8" />
          <line x1="19" y1="15" x2="17.9" y2="19.5" />
        </g>
      </svg>
    );
  }

  if (code >= 61 && code <= 67) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" className="weather-icon">
        <path
          d="M5.8 14.2h11.8a5.2 5.2 0 0 0 .4-10.4 6.6 6.6 0 0 0-12.4 2.5A4.1 4.1 0 0 0 5.8 14.2Z"
          fill="var(--weather-gloomy)"
          stroke="var(--weather-gloomy-line)"
          strokeWidth="1.25"
        />
        <g stroke="var(--weather-rain)" strokeWidth="1.9" strokeLinecap="round">
          <line x1="7.5" y1="16.4" x2="6.3" y2="20.4" />
          <line x1="11.4" y1="16.2" x2="10.2" y2="21" />
          <line x1="15.3" y1="16.4" x2="14.1" y2="20.4" />
          <line x1="18.2" y1="16" x2="17.2" y2="19.5" />
        </g>
      </svg>
    );
  }

  if (code >= 95 && code <= 99) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" className="weather-icon">
        <path
          d="M5.6 13.2h12.1a5.1 5.1 0 0 0 .4-10.2A6.7 6.7 0 0 0 5.6 5.6 4.2 4.2 0 0 0 5.6 13.2Z"
          fill="var(--weather-gloomy)"
          stroke="var(--weather-gloomy-line)"
          strokeWidth="1.25"
        />
        <path d="M12.6 12.2 9.6 17h2.8l-1.2 4.7 4.3-6.1h-2.8l1.1-3.4h-1.2Z" fill="var(--weather-sun)" />
        <g stroke="var(--weather-rain)" strokeWidth="1.7" strokeLinecap="round">
          <line x1="7.4" y1="15.8" x2="6.4" y2="19.4" />
          <line x1="17.2" y1="15.8" x2="16.2" y2="19.4" />
        </g>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" className="weather-icon">
      <path
        d="M6.5 14h10.8a4.8 4.8 0 0 0 .5-9.6 6.2 6.2 0 0 0-11.6 2.3A3.8 3.8 0 0 0 6.5 14Z"
        fill="var(--weather-cloud)"
        stroke="var(--weather-cloud-line)"
        strokeWidth="1.2"
      />
      <g stroke="var(--weather-rain)" strokeWidth="1.6" strokeLinecap="round">
        <line x1="8.5" y1="16.5" x2="7.5" y2="20" />
        <line x1="12" y1="16.5" x2="11" y2="20" />
        <line x1="15.5" y1="16.5" x2="14.5" y2="20" />
      </g>
    </svg>
  );
};

type ForecastRow = {
  point: WeatherForecastPoint;
  msk: ParsedForecastTime;
  local: ParsedForecastTime;
  isStart: boolean;
};

type ForecastGroup = {
  date: string;
  rows: ForecastRow[];
};

const WeatherBadge: React.FC<WeatherBadgeProps> = ({
  forecast,
  isLightTheme = false,
  eventName,
  eventDetails
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const startForecast = forecast[0];
  const tooltip = useMemo(
    () => (startForecast ? formatWeatherTooltip(startForecast) : ''),
    [startForecast]
  );
  const sortedForecast = useMemo(
    () => [...forecast].sort((a, b) => a.forecast_time_msk.localeCompare(b.forecast_time_msk)),
    [forecast]
  );
  const forecastGroups = useMemo<ForecastGroup[]>(() => {
    if (!startForecast) return [];

    const groups: ForecastGroup[] = [];
    sortedForecast.forEach(point => {
      const msk = parseForecastTime(point.forecast_time_msk);
      const local = parseForecastTime(point.forecast_time_local);
      const row: ForecastRow = { point, msk, local, isStart: point === startForecast };
      const lastGroup = groups[groups.length - 1];

      if (lastGroup && lastGroup.date === msk.date) {
        lastGroup.rows.push(row);
      } else {
        groups.push({ date: msk.date, rows: [row] });
      }
    });

    return groups;
  }, [sortedForecast, startForecast]);

  const handleOpen = useCallback(() => {
    setIsOpen(true);
  }, []);

  const handleClose = useCallback(() => {
    setIsOpen(false);
  }, []);

  if (!startForecast) {
    return null;
  }

  const temperature = Math.round(startForecast.temperature_2m);
  const startDescription = getWeatherDescription(startForecast.weather_code);

  return (
    <>
      <button
        type="button"
        className="weather-badge"
        title={tooltip}
        aria-label={`Прогноз погоды. На старт: ${startDescription}, ${temperature} градусов. Открыть полный прогноз`}
        onClick={handleOpen}
      >
        <WeatherIcon code={startForecast.weather_code} />
        <span className="weather-badge__temp">{temperature}°</span>
        <span className="weather-badge__desc">{startDescription}</span>
        <span className="weather-badge__action">
          <span>Прогноз</span>
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" className="weather-badge__arrow">
            <path
              d="M9 5 16 12 9 19"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </button>
      {isOpen && (
        <Modal
          title="Прогноз погоды"
          onClose={handleClose}
          variant="dialog"
          theme={isLightTheme ? 'light' : 'dark'}
          className="weather-panel"
          bodyClassName="weather-panel__body"
        >
          <div className="weather-panel__event">
            <strong>{eventName}</strong>
            {eventDetails && <span>{eventDetails}</span>}
          </div>
          <p className="weather-panel__note">
            Время указано московское (МСК) и местное на трассе.
          </p>
          <div className="weather-panel__list">
            {forecastGroups.map(group => (
              <section
                key={group.date || 'forecast'}
                className="weather-panel__group"
                aria-label={group.date ? `Прогноз на ${group.date}` : undefined}
              >
                {group.date && <h4 className="weather-panel__date">{group.date}</h4>}
                {group.rows.map((row, index) => {
                  const localDatePrefix =
                    row.local.date && row.local.date !== group.date ? `${row.local.date} ` : '';
                  return (
                    <div
                      key={`${row.point.forecast_time_msk}-${index}`}
                      className="weather-panel__row"
                    >
                      <div className="weather-panel__times">
                        <div className="weather-panel__time">
                          <time
                            className="weather-panel__time-value"
                            dateTime={row.point.forecast_time_msk}
                          >
                            {row.msk.time}
                          </time>
                          <span className="weather-panel__zone">МСК</span>
                        </div>
                        <div className="weather-panel__time-local">
                          <span className="weather-panel__time-value">
                            {`${localDatePrefix}${row.local.time}`}
                          </span>
                          <span className="weather-panel__zone">на трассе</span>
                        </div>
                      </div>
                      <WeatherIcon code={row.point.weather_code} />
                      <div className="weather-panel__text">
                        <div className="weather-panel__desc">
                          <span className="weather-panel__temp">
                            {Math.round(row.point.temperature_2m)}°C
                          </span>
                          <span className="weather-panel__desc-text">
                            {getWeatherDescription(row.point.weather_code)}
                          </span>
                          {row.isStart && <span className="weather-panel__tag">Старт</span>}
                        </div>
                        <div className="weather-panel__details">{formatWeatherDetails(row.point)}</div>
                      </div>
                    </div>
                  );
                })}
              </section>
            ))}
          </div>
        </Modal>
      )}
    </>
  );
};

export default React.memo(WeatherBadge);
