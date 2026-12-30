import React from 'react';
import Header from './Header';
import ScheduleRows from './ScheduleRows';
import { CommentatorScheduleData, DisplayScheduleItem } from '../types/schedule';
import './DaySection.css';

export type DaySectionProps = {
  date: string;
  day: string;
  rows: DisplayScheduleItem[];
  hiddenCount: number;
  hasEndedEvents: boolean;
  hasCancelledEvents: boolean;
  areEndedEventsShown: boolean;
  onToggleHiddenEvents: () => void;
  isLightTheme: boolean;
  commentatorSchedule: CommentatorScheduleData | null;
  commentatorScheduleLoading: boolean;
  commentatorScheduleError: string | null;
  single?: boolean;
};

const DaySection: React.FC<DaySectionProps> = ({
  date,
  day,
  rows,
  hiddenCount,
  hasEndedEvents,
  hasCancelledEvents,
  areEndedEventsShown,
  onToggleHiddenEvents,
  isLightTheme,
  commentatorSchedule,
  commentatorScheduleLoading,
  commentatorScheduleError,
  single = false,
}) => {
  const headingId = `day-heading-${date.replace(/\./g, '-')}${single ? '-single' : ''}`;

  return (
    <section
      className={`day-section ${single ? 'day-section--single' : ''}`}
      aria-labelledby={headingId}
    >
      <div className="day-section__header">
        <span id={headingId} className="sr-only">
          {date}, {day}
        </span>
        <Header
          date={date}
          day={day}
          isLightTheme={isLightTheme}
          eventCount={rows.length}
          hasEndedEvents={hasEndedEvents}
          hasCancelledEvents={hasCancelledEvents}
          areEndedEventsShown={areEndedEventsShown}
          hiddenCount={hiddenCount}
          onToggleEndedEvents={onToggleHiddenEvents}
        />
      </div>
      <div className="day-section__rows">
        <ScheduleRows
          rows={rows}
          isLightTheme={isLightTheme}
          commentatorSchedule={commentatorSchedule}
          commentatorScheduleLoading={commentatorScheduleLoading}
          commentatorScheduleError={commentatorScheduleError}
        />
      </div>
    </section>
  );
};

export default React.memo(DaySection);
