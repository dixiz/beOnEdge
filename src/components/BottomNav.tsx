import React from 'react';
import { ViewMode } from '../hooks/usePreferences';
import './BottomNav.css';

type BottomNavProps = {
  viewMode: ViewMode;
  onSelectView: (mode: ViewMode) => void;
  activeFilterCount: number;
  onOpenFilter: () => void;
  onOpenSettings: () => void;
};

const CalendarIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <rect x="3" y="5" width="18" height="16" rx="2.5" fill="none" stroke="currentColor" strokeWidth="2" />
    <path d="M3 10h18M8 3v4M16 3v4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const SingleDayIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <rect x="3" y="5" width="18" height="16" rx="2.5" fill="none" stroke="currentColor" strokeWidth="2" />
    <path d="M3 10h18M8 3v4M16 3v4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    <rect x="10" y="13" width="4" height="4" rx="1" fill="currentColor" />
  </svg>
);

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

const BottomNav: React.FC<BottomNavProps> = ({
  viewMode,
  onSelectView,
  activeFilterCount,
  onOpenFilter,
  onOpenSettings,
}) => (
  <nav className="mobile-nav" aria-label="Основная навигация">
    <button
      type="button"
      className={`mobile-nav__item ${viewMode === 'all' ? 'mobile-nav__item--active' : ''}`}
      onClick={() => onSelectView('all')}
      aria-current={viewMode === 'all' ? 'page' : undefined}
    >
      <CalendarIcon />
      <span>Все дни</span>
    </button>
    <button
      type="button"
      className={`mobile-nav__item ${viewMode === 'byDay' ? 'mobile-nav__item--active' : ''}`}
      onClick={() => onSelectView('byDay')}
      aria-current={viewMode === 'byDay' ? 'page' : undefined}
    >
      <SingleDayIcon />
      <span>По дням</span>
    </button>
    <button
      type="button"
      className="mobile-nav__item"
      onClick={onOpenFilter}
      aria-label={
        activeFilterCount > 0
          ? `Фильтры, активных ограничений: ${activeFilterCount}`
          : 'Фильтры'
      }
    >
      <span className="mobile-nav__icon-wrap">
        <FilterIcon />
        {activeFilterCount > 0 && (
          <span className="mobile-nav__badge" aria-hidden="true">
            {activeFilterCount}
          </span>
        )}
      </span>
      <span>Фильтры</span>
    </button>
    <button type="button" className="mobile-nav__item" onClick={onOpenSettings}>
      <SettingsIcon />
      <span>Настройки</span>
    </button>
  </nav>
);

export default BottomNav;
