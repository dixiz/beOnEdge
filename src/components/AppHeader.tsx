import React from 'react';
import SegmentedControl from './SegmentedControl';
import ZoomControl from './ZoomControl';
import DonationButtons from './DonationButtons';
import { ViewMode } from '../hooks/usePreferences';
import { FilterKey } from '../utils/scheduleFilters';
import './AppHeader.css';

export type ActiveFilterChip = {
  key: string;
  label: string;
  type: FilterKey;
  value: string;
};

type AppHeaderProps = {
  isLightTheme: boolean;
  onToggleTheme: () => void;
  useLocalTime: boolean;
  onToggleTime: (useLocal: boolean) => void;
  viewMode: ViewMode;
  onToggleViewMode: (mode: ViewMode) => void;
  onOpenFilter: () => void;
  onOpenSettings: () => void;
  activeFilters: ActiveFilterChip[];
  onRemoveActiveFilter: (type: FilterKey, value: string) => void;
  onResetFilters: () => void;
  contentScale: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onZoomReset: () => void;
};

const FilterIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path
      d="M4 5h16l-6 7v6l-4 1v-7L4 5Z"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const SettingsIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path
      d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Zm8 4.9v-2.8l-2.2-.6a7 7 0 0 0-.6-1.4l1.1-2-1.9-1.9-2 1.1a7 7 0 0 0-1.4-.6L12.4 3H9.6L9 5.2a7 7 0 0 0-1.4.6l-2-1.1-1.9 1.9 1.1 2a7 7 0 0 0-.6 1.4L2 10.6v2.8l2.2.6a7 7 0 0 0 .6 1.4l-1.1 2 1.9 1.9 2-1.1a7 7 0 0 0 1.4.6l.6 2.2h2.8l.6-2.2a7 7 0 0 0 1.4-.6l2 1.1 1.9-1.9-1.1-2a7 7 0 0 0 .6-1.4l2.2-.6Z"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
  </svg>
);

const ThemeIcon = ({ isLightTheme }: { isLightTheme: boolean }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    {isLightTheme ? (
      <path
        d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z"
        fill="currentColor"
      />
    ) : (
      <>
        <circle cx="12" cy="12" r="4.5" fill="currentColor" />
        <path
          d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </>
    )}
  </svg>
);

const CloseIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
  </svg>
);

const AppHeader: React.FC<AppHeaderProps> = ({
  isLightTheme,
  onToggleTheme,
  useLocalTime,
  onToggleTime,
  viewMode,
  onToggleViewMode,
  onOpenFilter,
  onOpenSettings,
  activeFilters,
  onRemoveActiveFilter,
  onResetFilters,
  contentScale,
  onZoomIn,
  onZoomOut,
  onZoomReset,
}) => {
  const filterCount = activeFilters.length;
  const filterLabel = filterCount > 0 ? `Фильтры, активных ограничений: ${filterCount}` : 'Фильтры';

  return (
    <header className="app-header">
      <div className="app-header__bar">
        <div className="app-header__brand-group">
          <a
            className="app-header__brand"
            href="https://vk.ru/be_on_edge"
            target="_blank"
            rel="noopener noreferrer"
            title="BeOnEdge во ВКонтакте"
            aria-label="BeOnEdge во ВКонтакте"
          >
            BE<span className="app-header__brand-accent">ON</span>EDGE
          </a>
          <DonationButtons />
        </div>

        <div className="app-header__controls">
          <SegmentedControl
            label="Часовой пояс"
            value={useLocalTime ? 'local' : 'msk'}
            options={[
              { value: 'msk', label: 'МСК' },
              { value: 'local', label: 'Мой пояс' },
            ]}
            onChange={value => onToggleTime(value === 'local')}
          />
          <SegmentedControl
            label="Режим просмотра"
            value={viewMode}
            options={[
              { value: 'all', label: 'Все дни' },
              { value: 'byDay', label: 'По дням' },
            ]}
            onChange={onToggleViewMode}
          />
        </div>

        <div className="app-header__actions">
          <button
            type="button"
            className="app-header__filter-button"
            onClick={onOpenFilter}
            aria-label={filterLabel}
          >
            <FilterIcon />
            <span className="app-header__filter-text">Фильтры</span>
            {filterCount > 0 && (
              <span className="app-header__badge" aria-hidden="true">
                {filterCount}
              </span>
            )}
          </button>

          <ZoomControl
            className="app-header__zoom"
            scale={contentScale}
            onZoomIn={onZoomIn}
            onZoomOut={onZoomOut}
            onReset={onZoomReset}
          />

          <button
            type="button"
            className="app-header__icon-button app-header__settings-button"
            onClick={onOpenSettings}
            aria-label="Настройки расписания"
            title="Настройки"
          >
            <SettingsIcon />
          </button>

          <button
            type="button"
            className="app-header__icon-button"
            onClick={onToggleTheme}
            aria-label={isLightTheme ? 'Включить тёмную тему' : 'Включить светлую тему'}
            title={isLightTheme ? 'Тёмная тема' : 'Светлая тема'}
          >
            <ThemeIcon isLightTheme={isLightTheme} />
          </button>
        </div>
      </div>

      {filterCount > 0 && (
        <div className="app-header__chips" aria-label="Активные фильтры">
          <div className="app-header__chips-scroll">
            {activeFilters.map(filter => (
              <button
                key={filter.key}
                type="button"
                className="filter-chip"
                onClick={() => onRemoveActiveFilter(filter.type, filter.value)}
                title={`Убрать фильтр: ${filter.label}`}
                aria-label={`Убрать фильтр: ${filter.label}`}
              >
                <span>{filter.label}</span>
                <CloseIcon />
              </button>
            ))}
          </div>
          <button type="button" className="app-header__chips-reset" onClick={onResetFilters}>
            Сбросить всё
          </button>
        </div>
      )}
    </header>
  );
};

export default React.memo(AppHeader);
