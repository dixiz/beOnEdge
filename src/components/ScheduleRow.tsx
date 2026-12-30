import React, { useCallback, useMemo, useState } from 'react';
import './ScheduleRow.css';
import ScheduleIcons from './ScheduleIcons';
import Commentator from './Commentator';
import Optionally from './Optionally';
import CalendarIcon from './CalendarIcon';
import CommentatorScheduleTable from './CommentatorScheduleTable';
import StatusBadge from './StatusBadge';
import Modal from './ui/Modal';
import { normalizeTime } from '../utils/timeUtils';
import { generateGoogleCalendarUrl, downloadICalendarFile } from '../utils/calendarUtils';
import { formatChampionship, formatStage } from '../utils/textUtils';
import { CommentatorScheduleData, ScheduleItem } from '../types/schedule';
import { WeatherForecastPoint } from '../types/weather';
import WeatherBadge from './WeatherBadge';

interface ScheduleRowProps {
  date: string;
  time: string;
  championship: string;
  stage?: string;
  place: string;
  session: string;
  isLightTheme?: boolean;
  showPC?: boolean;
  tgNumbers?: number[];
  bcuNumbers?: number[];
  showRT?: boolean;
  ruTube?: string;
  videoLink?: string;
  commentator1?: string;
  commentator2?: string;
  optionally?: string;
  duration?: string;
  liveTiming?: string;
  spotter?: string;
  displayTime?: string;
  startedLabel?: string;
  commentatorSchedule?: CommentatorScheduleData | null;
  commentatorScheduleLoading?: boolean;
  commentatorScheduleError?: string | null;
  weatherForecast?: WeatherForecastPoint[];
  isEnded?: boolean;
  isCancelled?: boolean;
  isLive?: boolean;
}

const CalendarGlyph = ({ letter }: { letter: string }) => (
  <span className="event-card__glyph" aria-hidden="true">
    <CalendarIcon letter={letter} fontSize="10" />
  </span>
);

const StopwatchGlyph = () => (
  <svg className="event-card__stopwatch" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <circle cx="12" cy="13" r="7.5" fill="none" stroke="currentColor" strokeWidth="2" />
    <path d="M9 2.5h6M12 13V9.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const ScheduleRow: React.FC<ScheduleRowProps> = ({
  date,
  time,
  championship,
  stage,
  place,
  session,
  isLightTheme = false,
  showPC = false,
  tgNumbers = [],
  bcuNumbers = [],
  showRT = false,
  ruTube,
  videoLink,
  commentator1,
  commentator2,
  optionally,
  duration,
  liveTiming,
  spotter,
  displayTime,
  startedLabel,
  commentatorSchedule,
  commentatorScheduleLoading = false,
  commentatorScheduleError,
  weatherForecast,
  isEnded = false,
  isCancelled = false,
  isLive = false,
}) => {
  const [isCommentatorScheduleOpen, setIsCommentatorScheduleOpen] = useState(false);

  const commentators = useMemo(() => {
    const filtered = [commentator1, commentator2].filter(Boolean) as string[];
    if (filtered.length === 0) {
      return ['Оригинальная дорожка'];
    }
    return filtered;
  }, [commentator1, commentator2]);

  const normalizedTime = useMemo(() => normalizeTime(time), [time]);
  const timeLabel = displayTime ?? normalizedTime;
  const formattedChampionship = useMemo(() => formatChampionship(championship), [championship]);
  const formattedStage = useMemo(() => formatStage(stage), [stage]);
  const weatherEventDetails = useMemo(
    () => [formattedStage, place, session].filter(Boolean).join(' · '),
    [formattedStage, place, session]
  );

  const scheduleItem = useMemo<ScheduleItem>(() => ({
    date,
    time,
    championship,
    stage,
    place,
    session,
    Duration: duration,
    day: '',
    Commentator1: commentator1,
    Commentator2: commentator2,
    Optionally: optionally
  }), [date, time, championship, stage, place, session, duration, commentator1, commentator2, optionally]);

  const handleAddToGoogleCalendar = useCallback(() => {
    const calendarUrl = generateGoogleCalendarUrl(scheduleItem);
    window.open(calendarUrl, '_blank');
  }, [scheduleItem]);

  const handleAddToYandexCalendar = useCallback(() => {
    downloadICalendarFile(scheduleItem);
  }, [scheduleItem]);

  const liveTimingUrl = useMemo(() => {
    const trimmed = liveTiming?.trim();
    if (!trimmed) return null;
    if (trimmed.toLowerCase() === 'нет') return null;
    return trimmed;
  }, [liveTiming]);

  const handleOpenLiveTiming = useCallback(() => {
    if (!liveTimingUrl) return;
    window.open(liveTimingUrl, '_blank');
  }, [liveTimingUrl]);

  const spotterUrl = useMemo(() => {
    const trimmed = spotter?.trim();
    if (!trimmed) return null;
    if (trimmed.toLowerCase() === 'нет') return null;
    return trimmed;
  }, [spotter]);

  const handleOpenSpotter = useCallback(() => {
    if (!spotterUrl) return;
    window.open(spotterUrl, '_blank');
  }, [spotterUrl]);

  const shouldShowCommentatorSchedule =
    commentatorScheduleLoading || !!commentatorSchedule || !!commentatorScheduleError;
  const hasBroadcast = showPC || tgNumbers.length > 0 || bcuNumbers.length > 0 || showRT;
  const hasWeather = !isEnded && !isCancelled && !!weatherForecast && weatherForecast.length > 0;

  const handleOpenCommentatorSchedule = useCallback(() => {
    setIsCommentatorScheduleOpen(true);
  }, []);

  const handleCloseCommentatorSchedule = useCallback(() => {
    setIsCommentatorScheduleOpen(false);
  }, []);

  return (
    <article
      className={`event-card schedule-row-wrapper ${isLightTheme ? 'schedule-row-wrapper--light schedule-row--light' : 'schedule-row-wrapper--dark schedule-row--dark'}`}
    >
      <div className="event-card__main">
        <div className="event-card__time-col">
          {startedLabel && (
            <span className="event-card__started">{startedLabel} · до</span>
          )}
          <time
            className={`event-card__time ${isLive ? 'event-card__time--live' : ''}`}
            aria-label={`Время начала ${timeLabel}`}
          >
            {timeLabel}
          </time>
          {isLive && <StatusBadge status="live" />}
          {isCancelled && <StatusBadge status="cancelled" />}
          {isEnded && <StatusBadge status="ended" />}
        </div>

        <div className="event-card__body">
          <h3 className="event-card__series">{formattedChampionship}</h3>

          {(formattedStage || place) && (
            <p className="event-card__meta">
              {formattedStage && <span>{formattedStage}</span>}
              {formattedStage && place && <span className="event-card__sep" aria-hidden="true"> · </span>}
              {place && <span>{place}</span>}
            </p>
          )}

          {session && <p className="event-card__session">{session}</p>}

          <div className="event-card__commentators">
            {commentators.map((name, idx) => (
              <Commentator
                key={`${name}-${idx}`}
                name={name}
                isFallback={!commentator1 && !commentator2}
              />
            ))}
          </div>

          {optionally && optionally.trim() && (
            <div className="event-card__important">
              <Optionally text={optionally.trim()} isLightTheme={isLightTheme} />
            </div>
          )}

          {hasWeather && weatherForecast && (
            <div className="event-card__weather">
              <WeatherBadge
                forecast={weatherForecast}
                isLightTheme={isLightTheme}
                eventName={formattedChampionship}
                eventDetails={weatherEventDetails}
              />
            </div>
          )}
        </div>
      </div>

      <footer className="event-card__footer">
        <div className="event-card__actions">
          {shouldShowCommentatorSchedule && (
            <button
              type="button"
              className="event-card__action event-card__action--schedule"
              onClick={handleOpenCommentatorSchedule}
            >
              <svg className="event-card__action-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path
                  d="M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3ZM6 11a6 6 0 0 0 12 0M12 17v4M8.5 21h7"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
              <span>Расписание комментаторов</span>
            </button>
          )}

          <button
            type="button"
            className="event-card__action"
            onClick={handleAddToGoogleCalendar}
            title="Добавить в Google Calendar"
            aria-label="Добавить в Google Calendar"
          >
            <CalendarGlyph letter="G" />
            <span>Google Календарь</span>
          </button>

          <button
            type="button"
            className="event-card__action"
            onClick={handleAddToYandexCalendar}
            title="Файл .ics для календаря"
            aria-label="Файл .ics для календаря"
          >
            <CalendarGlyph letter=".ics" />
            <span>.ics</span>
          </button>

          {liveTimingUrl && (
            <button
              type="button"
              className="event-card__action"
              onClick={handleOpenLiveTiming}
              title="Live timing"
              aria-label="Live timing"
            >
              <StopwatchGlyph />
              <span>Live timing</span>
            </button>
          )}

          {spotterUrl && (
            <button
              type="button"
              className="event-card__action"
              onClick={handleOpenSpotter}
              title="Spotter Guide"
              aria-label="Spotter Guide"
            >
              <span>Spotter Guide</span>
            </button>
          )}
        </div>

        {hasBroadcast && (
          <div className="event-card__broadcast">
            <span className="event-card__broadcast-label">Где смотреть</span>
            <ScheduleIcons
              showPC={showPC}
              tgNumbers={tgNumbers}
              bcuNumbers={bcuNumbers}
              showRT={showRT}
              rtLink={ruTube}
              videoLink={videoLink}
              isLightTheme={isLightTheme}
            />
          </div>
        )}
      </footer>

      {isCommentatorScheduleOpen && (
        <Modal
          title="Расписание комментаторов"
          onClose={handleCloseCommentatorSchedule}
          variant="dialog"
          theme={isLightTheme ? 'light' : 'dark'}
          className="commentator-modal"
          bodyClassName="commentator-modal__body"
        >
          {commentatorScheduleLoading && (
            <div className="commentator-schedule-message">Загрузка расписания...</div>
          )}
          {!commentatorScheduleLoading && commentatorScheduleError && (
            <div className="commentator-schedule-message commentator-schedule-message--error">
              {commentatorScheduleError}
            </div>
          )}
          {!commentatorScheduleLoading && !commentatorScheduleError && commentatorSchedule && (
            <div className="commentator-schedule-table-wrap">
              <CommentatorScheduleTable schedule={commentatorSchedule} variant="desktop" />
              <CommentatorScheduleTable schedule={commentatorSchedule} variant="mobile" />
            </div>
          )}
        </Modal>
      )}
    </article>
  );
};

export default ScheduleRow;
