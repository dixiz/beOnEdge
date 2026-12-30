import React, { useEffect, useRef } from 'react';
import './DaySlider.css';

export interface DayOption {
  date: string;
  dayName: string;
  shortLabel: string;
  dayNumber: string;
}

interface DaySliderProps {
  days: DayOption[];
  selectedDate: string | null;
  onSelect?: (date: string) => void;
  isLightTheme?: boolean;
}

const DaySlider: React.FC<DaySliderProps> = ({
  days,
  selectedDate,
  onSelect,
  isLightTheme = false,
}) => {
  const itemRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    if (!selectedDate) return;
    const activeItem = itemRefs.current[selectedDate];
    if (!activeItem || typeof activeItem.scrollIntoView !== 'function') return;

    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    activeItem.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      inline: 'center',
      block: 'nearest',
    });
  }, [selectedDate, days]);

  const selectAt = (index: number) => {
    const day = days[index];
    if (day) onSelect?.(day.date);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex: number | null = null;

    if (event.key === 'ArrowRight') {
      nextIndex = Math.min(days.length - 1, index + 1);
    } else if (event.key === 'ArrowLeft') {
      nextIndex = Math.max(0, index - 1);
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = days.length - 1;
    }

    if (nextIndex === null) return;
    event.preventDefault();
    selectAt(nextIndex);
    itemRefs.current[days[nextIndex].date]?.focus();
  };

  const activeIndex = selectedDate ? days.findIndex(day => day.date === selectedDate) : -1;
  const tabStopIndex = activeIndex >= 0 ? activeIndex : 0;

  return (
    <div
      className={`day-slider ${isLightTheme ? 'day-slider--light' : 'day-slider--dark'}`}
      role="group"
      aria-label="Дни расписания"
    >
      <div className="day-slider__track">
        {days.map((day, index) => {
          const isActive = day.date === selectedDate;
          return (
            <button
              type="button"
              key={day.date}
              ref={element => {
                itemRefs.current[day.date] = element;
              }}
              className={`day-slider__item ${isActive ? 'day-slider__item--active' : ''}`}
              onClick={() => onSelect && onSelect(day.date)}
              onKeyDown={event => handleKeyDown(event, index)}
              aria-pressed={isActive}
              aria-current={isActive ? 'date' : undefined}
              aria-label={`${day.dayName}, ${day.dayNumber}`}
              tabIndex={index === tabStopIndex ? 0 : -1}
            >
              <span className="day-slider__day">{day.shortLabel}</span>
              <span className="day-slider__date">{day.dayNumber}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default DaySlider;
