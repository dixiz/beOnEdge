import React from 'react';
import './StatusBadge.css';

export type EventStatus = 'live' | 'cancelled' | 'ended';

const STATUS_LABEL: Record<EventStatus, string> = {
  live: 'ЭФИР',
  cancelled: 'ОТМЕНЕНО',
  ended: 'ЗАВЕРШЕНО',
};

type StatusBadgeProps = {
  status: EventStatus;
};

const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => (
  <span className={`status-badge status-badge--${status}`}>
    {status === 'live' && <span className="status-badge__dot" aria-hidden="true" />}
    {STATUS_LABEL[status]}
  </span>
);

export default StatusBadge;
