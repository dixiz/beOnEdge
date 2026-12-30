import React from 'react';
import ScheduleRow from './ScheduleRow';
import { CommentatorScheduleData, DisplayScheduleItem } from '../types/schedule';
import { parseBooleanFlag } from '../utils/flagUtils';
import { getBcuNumbers, getTgNumbers } from '../utils/iconUtils';
import {
  isScheduleItemCancelled,
  isScheduleItemEnded,
  isScheduleItemLive,
} from '../utils/scheduleStatus';

type ScheduleRowsProps = {
  rows: DisplayScheduleItem[];
  isLightTheme: boolean;
  commentatorSchedule: CommentatorScheduleData | null;
  commentatorScheduleLoading: boolean;
  commentatorScheduleError: string | null;
};

const buildRowKey = (row: DisplayScheduleItem, index: number) =>
  `${row.date}_${row.time}_${row.championship}_${row.stage || ''}_${row.session}_${row.place}_${row.Commentator1 || ''}_${row.Commentator2 || ''}_${row.Optionally || ''}_${index}`;

const isCommentatorScheduleEvent = (item: Pick<DisplayScheduleItem, 'championship' | 'session'>) => {
  const championship = item.championship.trim();
  const session = item.session.trim();

  const isLeMans24h =
    championship.toLowerCase() === 'wec' &&
    session === '94-я гонка "24 часа Ле-Мана"';

  const isGtwcEuropeEndurance24h =
    championship === 'ГТВЧ Европа (Эндуранс)' &&
    session === 'Гонка (24 часа)';

  return isLeMans24h || isGtwcEuropeEndurance24h;
};

const shouldShowRtIcon = (value?: string): boolean => {
  const trimmed = value?.trim();
  if (!trimmed) return false;
  return parseBooleanFlag(trimmed);
};

const ScheduleRows: React.FC<ScheduleRowsProps> = ({
  rows,
  isLightTheme,
  commentatorSchedule,
  commentatorScheduleLoading,
  commentatorScheduleError,
}) => (
  <>
    {rows.map((row, index) => {
      const isCommentatorEvent = isCommentatorScheduleEvent(row);
      return (
        <ScheduleRow
          key={buildRowKey(row, index)}
          date={row.date}
          time={row.time}
          championship={row.championship}
          stage={row.stage}
          place={row.place}
          session={row.session}
          isLightTheme={isLightTheme}
          showPC={parseBooleanFlag(row.PC)}
          tgNumbers={getTgNumbers(row)}
          bcuNumbers={getBcuNumbers(row)}
          showRT={shouldShowRtIcon(row.RT)}
          ruTube={row.RuTube}
          videoLink={row.VideoLink}
          commentator1={row.Commentator1}
          commentator2={row.Commentator2}
          optionally={row.Optionally}
          duration={row.Duration}
          liveTiming={row.LiveTiming}
          spotter={row.Spotter}
          displayTime={row.displayTime}
          startedLabel={row.startedLabel}
          commentatorSchedule={isCommentatorEvent ? commentatorSchedule : undefined}
          commentatorScheduleLoading={isCommentatorEvent ? commentatorScheduleLoading : false}
          commentatorScheduleError={isCommentatorEvent ? commentatorScheduleError : null}
          weatherForecast={row.weatherForecast}
          isEnded={isScheduleItemEnded(row)}
          isCancelled={isScheduleItemCancelled(row)}
          isLive={isScheduleItemLive(row)}
        />
      );
    })}
  </>
);

export default React.memo(ScheduleRows);
