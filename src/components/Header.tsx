import React from 'react';
import './Header.css';
import { getHiddenEventsToggleLabel } from '../utils/scheduleStatus';
import { pluralizeEvents } from '../utils/textUtils';

interface HeaderProps {
  date: string;
  day: string;
  isLightTheme?: boolean;
  eventCount: number;
  hasEndedEvents?: boolean;
  hasCancelledEvents?: boolean;
  areEndedEventsShown?: boolean;
  hiddenCount?: number;
  onToggleEndedEvents?: () => void;
}

const Header: React.FC<HeaderProps> = ({
  date,
  day,
  eventCount,
  hasEndedEvents = false,
  hasCancelledEvents = false,
  areEndedEventsShown = false,
  hiddenCount = 0,
  onToggleEndedEvents
}) => {
  const hasHiddenEvents = hasEndedEvents || hasCancelledEvents;

  return (
    <div className="day-header">
      <div className="day-header__title">
        <span className="day-header__date">{date}</span>
        <span className="day-header__weekday">{day}</span>
        <span className="day-header__count">
          {eventCount} {pluralizeEvents(eventCount)}
        </span>
      </div>
      {hasHiddenEvents && onToggleEndedEvents && (
        <button
          type="button"
          className={`day-header__toggle ${areEndedEventsShown ? 'day-header__toggle--active' : ''}`}
          onClick={onToggleEndedEvents}
          aria-pressed={areEndedEventsShown}
        >
          {getHiddenEventsToggleLabel(
            hasEndedEvents,
            hasCancelledEvents,
            areEndedEventsShown,
            areEndedEventsShown ? 0 : hiddenCount
          )}
        </button>
      )}
    </div>
  );
};

export default React.memo(Header);
