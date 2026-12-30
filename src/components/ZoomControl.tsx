import React, { useId } from 'react';
import {
  CONTENT_SCALE_STEP,
  MAX_CONTENT_SCALE,
  MIN_CONTENT_SCALE,
} from '../hooks/usePreferences';
import './ZoomControl.css';

type ZoomControlProps = {
  scale: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onReset: () => void;
  className?: string;
};

export const formatScalePercent = (scale: number): string => `${Math.round(scale * 100)}%`;

const ZoomControl: React.FC<ZoomControlProps> = ({
  scale,
  onZoomIn,
  onZoomOut,
  onReset,
  className = '',
}) => {
  const label = formatScalePercent(scale);
  const inputId = useId();
  const atMin = scale <= MIN_CONTENT_SCALE + 0.0001;
  const atMax = scale >= MAX_CONTENT_SCALE - 0.0001;

  return (
    <div
      className={`zoom-control ${className}`.trim()}
      role="group"
      aria-label={`Масштаб расписания. Шаг ${Math.round(CONTENT_SCALE_STEP * 100)} процентов`}
      data-zoom-label={inputId}
    >
      <button
        type="button"
        className="zoom-control__button"
        onClick={onZoomOut}
        disabled={atMin}
        aria-label={`Уменьшить масштаб. Текущий: ${label}`}
        title="Уменьшить масштаб"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path d="M5 12h14" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      </button>
      <button
        type="button"
        className="zoom-control__value"
        onClick={onReset}
        disabled={atMax}
        aria-label={`Сбросить масштаб до 100%. Текущий: ${label}`}
        title="Сбросить до 100%"
      >
        <span aria-live="polite">{label}</span>
      </button>
      <button
        type="button"
        className="zoom-control__button"
        onClick={onZoomIn}
        disabled={atMax}
        aria-label={`Увеличить масштаб. Текущий: ${label}`}
        title="Увеличить масштаб"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      </button>
    </div>
  );
};

export default ZoomControl;
