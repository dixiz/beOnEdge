import React from 'react';
import { CommentatorScheduleData } from '../types/schedule';

export const COMMENTATOR_SCHEDULE_COLORS = [
  '#F6C90E',
  '#4CC9F0',
  '#F72585',
  '#80ED99',
  '#B5179E',
  '#FF9F1C',
  '#2EC4B6',
  '#A3CEF1',
  '#E76F51',
  '#CDB4DB',
  '#90BE6D',
  '#F28482'
];

type TableVariant = 'desktop' | 'mobile';

type CommentatorScheduleTableProps = {
  schedule: CommentatorScheduleData;
  variant: TableVariant;
};

const getRowStyle = (rowIndex: number): React.CSSProperties => ({
  '--commentator-schedule-color':
    COMMENTATOR_SCHEDULE_COLORS[rowIndex % COMMENTATOR_SCHEDULE_COLORS.length]
} as React.CSSProperties);

const SlotMark = () => <span className="commentator-schedule-table__mark" />;

const DesktopTable: React.FC<{ schedule: CommentatorScheduleData }> = ({ schedule }) => (
  <table className="commentator-schedule-table commentator-schedule-table--desktop">
    <thead>
      <tr>
        <th className="commentator-schedule-table__name-header">Комментатор</th>
        {schedule.times.map((time, index) => (
          <th key={`${time}-${index}`} className="commentator-schedule-table__time">
            <span className="commentator-schedule-table__time-label">{time}</span>
          </th>
        ))}
      </tr>
    </thead>
    <tbody>
      {schedule.rows.map((row, rowIndex) => (
        <tr key={row.commentator} style={getRowStyle(rowIndex)}>
          <th className="commentator-schedule-table__name" scope="row">
            {row.commentator}
          </th>
          {row.slots.map((isActive, index) => (
            <td
              key={`${row.commentator}-${index}`}
              className={`commentator-schedule-table__slot ${isActive ? 'commentator-schedule-table__slot--active' : ''}`}
              aria-label={`${row.commentator}, ${schedule.times[index]}: ${isActive ? 'присутствует' : 'нет'}`}
            >
              {isActive ? <SlotMark /> : null}
            </td>
          ))}
        </tr>
      ))}
    </tbody>
  </table>
);

const MobileTable: React.FC<{ schedule: CommentatorScheduleData }> = ({ schedule }) => (
  <table className="commentator-schedule-table commentator-schedule-table--mobile">
    <thead>
      <tr>
        <th className="commentator-schedule-mobile__time-header">Время</th>
        {schedule.rows.map((row, rowIndex) => (
          <th
            key={row.commentator}
            className="commentator-schedule-mobile__commentator"
            style={getRowStyle(rowIndex)}
          >
            {row.commentator}
          </th>
        ))}
      </tr>
    </thead>
    <tbody>
      {schedule.times.map((time, timeIndex) => (
        <tr key={`${time}-${timeIndex}`}>
          <th className="commentator-schedule-mobile__time" scope="row">
            {time}
          </th>
          {schedule.rows.map((row, rowIndex) => {
            const isActive = row.slots[timeIndex];
            return (
              <td
                key={`${time}-${row.commentator}`}
                className={`commentator-schedule-mobile__slot ${isActive ? 'commentator-schedule-mobile__slot--active' : ''}`}
                style={getRowStyle(rowIndex)}
                aria-label={`${time}, ${row.commentator}: ${isActive ? 'присутствует' : 'нет'}`}
              >
                {isActive ? <SlotMark /> : null}
              </td>
            );
          })}
        </tr>
      ))}
    </tbody>
  </table>
);

const CommentatorScheduleTable: React.FC<CommentatorScheduleTableProps> = ({
  schedule,
  variant
}) =>
  variant === 'desktop' ? (
    <DesktopTable schedule={schedule} />
  ) : (
    <MobileTable schedule={schedule} />
  );

export default CommentatorScheduleTable;
