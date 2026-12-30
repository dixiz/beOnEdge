import React, { useEffect, useState, useMemo, useCallback, useRef } from 'react';
import './App.css';
import AppHeader, { ActiveFilterChip } from './components/AppHeader';
import BottomNav from './components/BottomNav';
import SettingsSheet from './components/SettingsSheet';
import FilterPanel from './components/FilterPanel';
import DaySection from './components/DaySection';
import DaySlider, { DayOption } from './components/DaySlider';
import EventLogo from './components/EventLogo';
import { CommentatorScheduleData, DisplayScheduleItem, ScheduleItem } from './types/schedule';
import { WeatherForecastPoint } from './types/weather';
import {
  COMMENTATOR_SCHEDULE_CSV_URL,
  CSV_URL,
  PRIORITY_SERIES,
  WEATHER_CACHE_URL,
} from './constants';
import { parseCSV, parseCommentatorScheduleCSV } from './utils/csvParser';
import { buildWeatherEventKey, buildWeatherLookupMap, parseWeatherCache } from './utils/weatherUtils';
import { groupBy } from './utils/dataUtils';
import {
  convertFromGMT3ToLocal,
  isDateEqualOrAfterToday,
  parseDate,
  getDayOfWeekFromDate,
} from './utils/dateUtils';
import {
  filterSchedule,
  isFilterNarrowed,
  ORIGINAL_COMMENTARY,
  removeFilterValue as removeFilterValueFromSelection,
  ScheduleFilters,
} from './utils/scheduleFilters';
import {
  isScheduleFlagTrue,
  isScheduleItemCancelled,
  isScheduleItemEnded,
  isScheduleItemHiddenByStatus,
} from './utils/scheduleStatus';
import {
  CONTENT_SCALE_STEP,
  MAX_CONTENT_SCALE,
  MIN_CONTENT_SCALE,
  usePreferences,
  ViewMode,
} from './hooks/usePreferences';

const isScheduleReady = (loading: boolean, error: string | null, originalSchedule: ScheduleItem[]) =>
  !loading && !error && originalSchedule.length > 0;

const parseDurationMs = (duration?: string): number => {
  if (!duration) return 0;
  const cleaned = duration.trim();
  if (!cleaned) return 0;
  const parts = cleaned.split(':').map(part => part.trim());
  let h = 0;
  let m = 0;
  let s = 0;
  if (parts.length === 3) {
    [h, m, s] = parts.map(part => Number(part));
  } else if (parts.length === 2) {
    [h, m] = parts.map(part => Number(part));
    s = 0;
  } else {
    return 0;
  }
  if ([h, m, s].some(value => Number.isNaN(value))) return 0;
  return Math.max(0, ((h * 60 + m) * 60 + s) * 1000);
};

const getStartDate = (item: ScheduleItem): Date => {
  const [dayRaw, monthRaw, yearRaw] = (item.date ?? '').split('.');
  const [hoursRaw, minutesRaw] = (item.time ?? '').split(':');

  if (!dayRaw || !monthRaw || !yearRaw || !hoursRaw || !minutesRaw) return new Date(NaN);

  const fullYear = yearRaw.length === 2 ? `20${yearRaw}` : yearRaw;
  const day = dayRaw.padStart(2, '0');
  const month = monthRaw.padStart(2, '0');
  const hours = hoursRaw.padStart(2, '0');
  const minutes = minutesRaw.padStart(2, '0');

  return new Date(`${fullYear}-${month}-${day}T${hours}:${minutes}:00`);
};

const formatDateShort = (date: Date): string => {
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = String(date.getFullYear()).slice(-2);
  return `${day}.${month}.${year}`;
};

const addCarryoverItems = (items: ScheduleItem[], today: Date): DisplayScheduleItem[] => {
  const result: DisplayScheduleItem[] = [...items];
  const todayKey = `${today.getFullYear()}-${today.getMonth()}-${today.getDate()}`;
  const yesterday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1);
  const yesterdayKey = `${yesterday.getFullYear()}-${yesterday.getMonth()}-${yesterday.getDate()}`;

  items.forEach(item => {
    const durationMs = parseDurationMs(item.Duration);
    if (!durationMs) return;

    const startDate = getStartDate(item);
    if (Number.isNaN(startDate.getTime())) return;
    const startKey = `${startDate.getFullYear()}-${startDate.getMonth()}-${startDate.getDate()}`;
    if (startKey !== yesterdayKey) return;

    const endDate = new Date(startDate.getTime() + durationMs);
    const endKey = `${endDate.getFullYear()}-${endDate.getMonth()}-${endDate.getDate()}`;
    if (endKey !== todayKey) return;

    const endTimeStr = `${String(endDate.getHours()).padStart(2, '0')}:${String(endDate.getMinutes()).padStart(2, '0')}`;
    const endDateStr = formatDateShort(endDate);
    const startLabel = `с ${formatDateShort(startDate)}`;

    result.unshift({
      ...item,
      date: endDateStr,
      day: getDayOfWeekFromDate(endDateStr),
      time: endTimeStr,
      displayTime: endTimeStr,
      startedLabel: startLabel,
      isCarryover: true
    });
  });

  return result;
};

const DAY_SHORT_LABEL: Record<string, string> = {
  'понедельник': 'Пн',
  'вторник': 'Вт',
  'среда': 'Ср',
  'четверг': 'Чт',
  'пятница': 'Пт',
  'суббота': 'Сб',
  'воскресенье': 'Вс'
};

const scrollToPageTop = () => {
  const startY = window.scrollY || window.pageYOffset || 0;
  if (startY <= 0) return;

  const prefersReducedMotion =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
};

function App() {
  const [originalSchedule, setOriginalSchedule] = useState<ScheduleItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [scheduleRequestId, setScheduleRequestId] = useState(0);
  const [commentatorSchedule, setCommentatorSchedule] = useState<CommentatorScheduleData | null>(null);
  const [commentatorScheduleLoading, setCommentatorScheduleLoading] = useState(false);
  const [commentatorScheduleError, setCommentatorScheduleError] = useState<string | null>(null);
  const [weatherLookupMap, setWeatherLookupMap] = useState<Map<string, WeatherForecastPoint[]>>(new Map());
  const { preferences, updatePreferences } = usePreferences();
  const { isLightTheme, useLocalTime, viewMode, contentScale } = preferences;
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [appliedSeries, setAppliedSeries] = useState<string[]>([]);
  const [appliedDays, setAppliedDays] = useState<string[]>([]);
  const [appliedTracks, setAppliedTracks] = useState<string[]>([]);
  const [appliedCommentators, setAppliedCommentators] = useState<string[]>([]);
  const [shownHiddenDays, setShownHiddenDays] = useState<Set<string>>(() => new Set());
  const [chromeHeight, setChromeHeight] = useState(0);
  const chromeRef = useRef<HTMLDivElement | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    document.documentElement.dataset.theme = isLightTheme ? 'light' : 'dark';
  }, [isLightTheme]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    fetch(CSV_URL)
      .then(r => {
        if (!r.ok) throw new Error('Ошибка загрузки данных.');
        return r.text();
      })
      .then(text => {
        try {
          const parsed = parseCSV(text);
          if (parsed.length === 0) {
            throw new Error('Данные не найдены');
          }
          if (!cancelled) setOriginalSchedule(parsed);
        } catch (parseError) {
          if (!cancelled) {
            setError(parseError instanceof Error ? parseError.message : 'Ошибка обработки данных');
          }
        }
      })
      .catch(e => {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Ошибка загрузки данных');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [scheduleRequestId]);

  useEffect(() => {
    let cancelled = false;
    setCommentatorScheduleLoading(true);
    setCommentatorScheduleError(null);

    fetch(COMMENTATOR_SCHEDULE_CSV_URL)
      .then(r => {
        if (!r.ok) throw new Error('Ошибка загрузки расписания комментаторов.');
        return r.text();
      })
      .then(text => {
        try {
          const parsed = parseCommentatorScheduleCSV(text);
          if (parsed.times.length === 0 || parsed.rows.length === 0) {
            throw new Error('Расписание комментаторов не найдено');
          }
          if (!cancelled) setCommentatorSchedule(parsed);
        } catch (parseError) {
          if (!cancelled) {
            setCommentatorScheduleError(
              parseError instanceof Error
                ? parseError.message
                : 'Ошибка обработки расписания комментаторов'
            );
          }
        }
      })
      .catch(e => {
        if (!cancelled) {
          setCommentatorScheduleError(
            e instanceof Error ? e.message : 'Ошибка загрузки расписания комментаторов'
          );
        }
      })
      .finally(() => {
        if (!cancelled) setCommentatorScheduleLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch(WEATHER_CACHE_URL)
      .then(r => {
        if (!r.ok) throw new Error('Ошибка загрузки прогноза погоды.');
        return r.text();
      })
      .then(text => {
        const parsed = parseWeatherCache(text);
        if (!cancelled) setWeatherLookupMap(buildWeatherLookupMap(parsed.events));
      })
      .catch(() => {
        if (!cancelled) setWeatherLookupMap(new Map());
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Мемоизация конвертированного расписания с фильтрацией по дате
  const convertedSchedule = useMemo(() => {
    let schedule = originalSchedule;

    // Оставляем только строки, где PC = Истина/TRUE/✓/1 (или явно "истина")
    schedule = schedule.filter(item => isScheduleFlagTrue(item.PC));

    schedule = schedule.map(item => ({
      ...item,
      weatherForecast: weatherLookupMap.get(buildWeatherEventKey({
        date: item.date,
        time: item.time,
        championship: item.championship,
        stage: item.stage
      }))
    }));

    // Конвертируем время, если нужно
    if (useLocalTime && schedule.length > 0) {
      schedule = schedule.map(convertFromGMT3ToLocal);
    }

    // Фильтруем: оставляем только дни, которые равны или старше текущего дня,
    // а также события, начавшиеся вчера и продолжающиеся сегодня
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1);
    return schedule.filter(item => {
      if (isDateEqualOrAfterToday(item.date)) return true;
      const durationMs = parseDurationMs(item.Duration);
      if (!durationMs) return false;
      const startDate = getStartDate(item);
      const startKey = `${startDate.getFullYear()}-${startDate.getMonth()}-${startDate.getDate()}`;
      const yKey = `${yesterday.getFullYear()}-${yesterday.getMonth()}-${yesterday.getDate()}`;
      if (startKey !== yKey) return false;
      const endDate = new Date(startDate.getTime() + durationMs);
      const endDateOnly = new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate());
      return endDateOnly >= today;
    });
  }, [useLocalTime, originalSchedule, weatherLookupMap]);

  const normalizeDateShort = useCallback((dateStr: string) => {
    const [d = '', m = '', y = ''] = dateStr.split('.');
    return `${d.padStart(2, '0')}.${m.padStart(2, '0')}.${y.slice(-2)}`;
  }, []);

  const normalizedSchedule = useMemo(() => {
    return convertedSchedule.map(item => ({
      ...item,
      date: normalizeDateShort(item.date),
    }));
  }, [convertedSchedule, normalizeDateShort]);

  // Все серии, присутствующие в текущем расписании
  const seriesList = useMemo(() => {
    const set = new Set<string>();
    normalizedSchedule.forEach(item => {
      if (item.championship) set.add(item.championship);
    });
    return Array.from(set).sort((a, b) => {
      const priorityA = PRIORITY_SERIES.indexOf(a);
      const priorityB = PRIORITY_SERIES.indexOf(b);

      if (priorityA !== -1 || priorityB !== -1) {
        if (priorityA === -1) return 1;
        if (priorityB === -1) return -1;
        return priorityA - priorityB;
      }

      return a.localeCompare(b, 'ru');
    });
  }, [normalizedSchedule]);

  // Все даты в расписании (для фильтра по дням), сортировка по возрастанию
  const daysList = useMemo(() => {
    const set = new Set<string>();
    normalizedSchedule.forEach(item => {
      if (item.date) set.add(item.date);
    });
    return Array.from(set).sort((a, b) => parseDate(a).getTime() - parseDate(b).getTime());
  }, [normalizedSchedule]);

  // Все трассы (place) для фильтра по трассам
  const tracksList = useMemo(() => {
    const set = new Set<string>();
    normalizedSchedule.forEach(item => {
      if (item.place && item.place.trim() !== '') {
        set.add(item.place);
      }
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'ru'));
  }, [normalizedSchedule]);

  // Все комментаторы (Commentator1/2 или отсутствие как "Оригинальная дорожка")
  const commentatorsList = useMemo(() => {
    const set = new Set<string>();
    normalizedSchedule.forEach(item => {
      const hasComm1 = !!item.Commentator1;
      const hasComm2 = !!item.Commentator2;
      if (hasComm1 && item.Commentator1) set.add(item.Commentator1);
      if (hasComm2 && item.Commentator2) set.add(item.Commentator2);
      if (!hasComm1 && !hasComm2) set.add(ORIGINAL_COMMENTARY);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'ru'));
  }, [normalizedSchedule]);

  const filterLists = useMemo<ScheduleFilters>(
    () => ({
      series: seriesList,
      days: daysList,
      tracks: tracksList,
      commentators: commentatorsList,
    }),
    [seriesList, daysList, tracksList, commentatorsList]
  );

  const appliedFilters = useMemo<ScheduleFilters>(
    () => ({
      series: appliedSeries,
      days: appliedDays,
      tracks: appliedTracks,
      commentators: appliedCommentators,
    }),
    [appliedSeries, appliedDays, appliedTracks, appliedCommentators]
  );

  const activeFilterLabels = useMemo<ActiveFilterChip[]>(() => {
    const labels: ActiveFilterChip[] = [];

    if (isFilterNarrowed(appliedSeries, seriesList)) {
      appliedSeries.forEach(series => {
        labels.push({ key: `series-${series}`, label: series, type: 'series', value: series });
      });
    }

    if (isFilterNarrowed(appliedDays, daysList)) {
      appliedDays.forEach(day => {
        labels.push({
          key: `days-${day}`,
          label: `${day.slice(0, 2)}.${day.slice(3, 5)}.${day.slice(-2)}, ${getDayOfWeekFromDate(day)}`,
          type: 'days',
          value: day,
        });
      });
    }

    if (isFilterNarrowed(appliedTracks, tracksList)) {
      appliedTracks.forEach(track => {
        labels.push({ key: `tracks-${track}`, label: track, type: 'tracks', value: track });
      });
    }

    if (isFilterNarrowed(appliedCommentators, commentatorsList)) {
      appliedCommentators.forEach(commentator => {
        labels.push({
          key: `commentators-${commentator}`,
          label: commentator,
          type: 'commentators',
          value: commentator,
        });
      });
    }

    return labels;
  }, [
    appliedSeries,
    seriesList,
    appliedDays,
    daysList,
    appliedTracks,
    tracksList,
    appliedCommentators,
    commentatorsList,
  ]);

  // Пустой выбор означает отсутствие ограничения — инициализация списками не нужна.
  const filteredSchedule = useMemo(
    () => filterSchedule(normalizedSchedule, appliedFilters, filterLists),
    [normalizedSchedule, appliedFilters, filterLists]
  );

  const scheduleWithCarryover = useMemo<DisplayScheduleItem[]>(() => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const withCarryover = addCarryoverItems(filteredSchedule, today);
    const yesterday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1);
    const yesterdayStr = formatDateShort(yesterday);
    return withCarryover.filter(item => item.date !== yesterdayStr);
  }, [filteredSchedule]);

  const endedDays = useMemo(() => {
    const dates = new Set<string>();
    scheduleWithCarryover.forEach(item => {
      if (isScheduleItemEnded(item)) dates.add(item.date);
    });
    return dates;
  }, [scheduleWithCarryover]);

  const cancelledDays = useMemo(() => {
    const dates = new Set<string>();
    scheduleWithCarryover.forEach(item => {
      if (isScheduleItemCancelled(item)) dates.add(item.date);
    });
    return dates;
  }, [scheduleWithCarryover]);

  const hiddenEventCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    scheduleWithCarryover.forEach(item => {
      if (isScheduleItemHiddenByStatus(item)) {
        counts[item.date] = (counts[item.date] || 0) + 1;
      }
    });
    return counts;
  }, [scheduleWithCarryover]);

  const displaySchedule = useMemo(
    () => scheduleWithCarryover.filter(
      item => !isScheduleItemHiddenByStatus(item) || shownHiddenDays.has(item.date)
    ),
    [scheduleWithCarryover, shownHiddenDays]
  );

  // Даты после применения фильтров (для слайдера по дням)
  const filteredDaysList = useMemo(() => {
    const set = new Set<string>();
    scheduleWithCarryover.forEach(item => {
      if (item.date) set.add(item.date);
    });
    return Array.from(set).sort((a, b) => parseDate(a).getTime() - parseDate(b).getTime());
  }, [scheduleWithCarryover]);

  const dayOptions: DayOption[] = useMemo(() => {
    return filteredDaysList.map(date => {
      const dayName = getDayOfWeekFromDate(date);
      const shortLabel = DAY_SHORT_LABEL[dayName] || `${dayName.charAt(0).toUpperCase()}${dayName.slice(1, 2)}`;
      const [dayNumber = '', month = ''] = date.split('.');
      return {
        date,
        dayName,
        shortLabel,
        dayNumber: `${dayNumber}.${month}`,
      };
    });
  }, [filteredDaysList]);

  useEffect(() => {
    if (viewMode === 'byDay' && dayOptions.length > 0) {
      setSelectedDay(prev => {
        if (prev && dayOptions.some(d => d.date === prev)) return prev;
        return dayOptions[0].date;
      });
    }
    if (viewMode === 'all') {
      setSelectedDay(null);
    }
  }, [viewMode, dayOptions]);

  // Мемоизация группировки по дням
  const byDay = useMemo(() => {
    const grouped = groupBy(scheduleWithCarryover, r => `${r.date}_${r.day}`);
    Object.keys(grouped).forEach(key => {
      grouped[key] = grouped[key].filter(
        item => !isScheduleItemHiddenByStatus(item) || shownHiddenDays.has(item.date)
      );
    });
    return grouped;
  }, [scheduleWithCarryover, shownHiddenDays]);

  const rowsByDate = useMemo(() => {
    return groupBy(displaySchedule, r => r.date);
  }, [displaySchedule]);

  const timeToMinutes = useCallback((time: string) => {
    const [h = '0', m = '0'] = time.split(':');
    return Number(h) * 60 + Number(m);
  }, []);

  const sortDayRows = useCallback((rows: DisplayScheduleItem[]) => {
    return [...rows].sort((a, b) => {
      const aCarry = a.isCarryover ? 1 : 0;
      const bCarry = b.isCarryover ? 1 : 0;
      if (aCarry !== bCarry) return bCarry - aCarry;
      return timeToMinutes(a.time) - timeToMinutes(b.time);
    });
  }, [timeToMinutes]);

  const handleToggleTheme = useCallback(() => {
    updatePreferences(prev => ({ isLightTheme: !prev.isLightTheme }));
  }, [updatePreferences]);

  const handleSetTheme = useCallback((isLight: boolean) => {
    updatePreferences({ isLightTheme: isLight });
  }, [updatePreferences]);

  const handleToggleTime = useCallback((useLocal: boolean) => {
    updatePreferences({ useLocalTime: useLocal });
  }, [updatePreferences]);

  const handleToggleViewMode = useCallback((mode: ViewMode) => {
    updatePreferences({ viewMode: mode });
  }, [updatePreferences]);

  const showMenu = isScheduleReady(loading, error, originalSchedule);

  useEffect(() => {
    const el = chromeRef.current;
    if (!showMenu || !el) {
      setChromeHeight(0);
      return;
    }

    const update = () => setChromeHeight(el.getBoundingClientRect().height);
    update();

    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [showMenu]);

  const handleOpenFilter = useCallback(() => {
    setIsFilterOpen(true);
  }, []);

  const handleCloseFilter = useCallback(() => {
    setIsFilterOpen(false);
  }, []);

  const handleApplyFilter = useCallback((next: ScheduleFilters) => {
    setAppliedSeries(next.series);
    setAppliedDays(next.days);
    setAppliedTracks(next.tracks);
    setAppliedCommentators(next.commentators);
    setIsFilterOpen(false);
    scrollToPageTop();
  }, []);

  const handleResetFilter = useCallback(() => {
    setAppliedSeries(seriesList);
    setAppliedDays(daysList);
    setAppliedTracks(tracksList);
    setAppliedCommentators(commentatorsList);
    setIsFilterOpen(false);
    scrollToPageTop();
  }, [seriesList, daysList, tracksList, commentatorsList]);

  const removeFilterValue = useCallback(
    (type: ActiveFilterChip['type'], value: string) => {
      if (type === 'series') {
        setAppliedSeries(current => removeFilterValueFromSelection(current, seriesList, value));
        return;
      }
      if (type === 'days') {
        setAppliedDays(current => removeFilterValueFromSelection(current, daysList, value));
        return;
      }
      if (type === 'tracks') {
        setAppliedTracks(current => removeFilterValueFromSelection(current, tracksList, value));
        return;
      }
      setAppliedCommentators(current => removeFilterValueFromSelection(current, commentatorsList, value));
    },
    [seriesList, daysList, tracksList, commentatorsList]
  );

  const updateScale = useCallback(
    (updater: (scale: number) => number) => {
      updatePreferences(prev => ({ contentScale: updater(prev.contentScale) }));
    },
    [updatePreferences]
  );

  const handleZoomIn = useCallback(() => {
    updateScale(prev => Math.min(MAX_CONTENT_SCALE, Number((prev + CONTENT_SCALE_STEP).toFixed(2))));
  }, [updateScale]);

  const handleZoomOut = useCallback(() => {
    updateScale(prev => Math.max(MIN_CONTENT_SCALE, Number((prev - CONTENT_SCALE_STEP).toFixed(2))));
  }, [updateScale]);

  const handleZoomReset = useCallback(() => {
    updatePreferences({ contentScale: 1 });
  }, [updatePreferences]);

  const sliderVisible = viewMode === 'byDay' && dayOptions.length > 0;
  const selectedDayRows = useMemo(
    () => (selectedDay ? rowsByDate[selectedDay] || [] : []),
    [selectedDay, rowsByDate]
  );
  const sortedSelectedDayRows = useMemo(
    () => sortDayRows(selectedDayRows as DisplayScheduleItem[]),
    [selectedDayRows, sortDayRows]
  );
  const sortedDayEntries = useMemo(() => {
    return Object.entries(byDay).sort(([aKey], [bKey]) => {
      const [aDate] = aKey.split('_');
      const [bDate] = bKey.split('_');
      return parseDate(aDate).getTime() - parseDate(bDate).getTime();
    });
  }, [byDay]);
  const selectedDayMeta = selectedDay ? dayOptions.find(d => d.date === selectedDay) : undefined;
  const scheduleContentStyle = { zoom: contentScale } as React.CSSProperties;
  const appContainerStyle = { '--chrome-height': `${chromeHeight}px` } as React.CSSProperties;

  const selectAdjacentDay = useCallback((direction: 1 | -1) => {
    if (viewMode !== 'byDay' || !selectedDay || dayOptions.length <= 1) return;

    const currentIndex = dayOptions.findIndex(day => day.date === selectedDay);
    if (currentIndex < 0) return;

    const nextIndex = currentIndex + direction;
    if (nextIndex < 0 || nextIndex >= dayOptions.length) return;

    setSelectedDay(dayOptions[nextIndex].date);
  }, [viewMode, selectedDay, dayOptions]);

  const handleScheduleTouchStart = useCallback((event: React.TouchEvent<HTMLDivElement>) => {
    if (viewMode !== 'byDay' || window.innerWidth > 720) return;

    const touch = event.touches[0];
    if (!touch) return;

    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  }, [viewMode]);

  const handleScheduleTouchEnd = useCallback((event: React.TouchEvent<HTMLDivElement>) => {
    if (viewMode !== 'byDay' || window.innerWidth > 720 || !touchStartRef.current) return;

    const touch = event.changedTouches[0];
    if (!touch) return;

    const deltaX = touch.clientX - touchStartRef.current.x;
    const deltaY = touch.clientY - touchStartRef.current.y;
    touchStartRef.current = null;

    const minSwipeDistance = 50;
    const isHorizontalSwipe = Math.abs(deltaX) > minSwipeDistance && Math.abs(deltaX) > Math.abs(deltaY) * 1.4;
    if (!isHorizontalSwipe) return;

    selectAdjacentDay(deltaX < 0 ? 1 : -1);
  }, [viewMode, selectAdjacentDay]);

  const handleScheduleTouchCancel = useCallback(() => {
    touchStartRef.current = null;
  }, []);

  const handleToggleHiddenForDay = useCallback((date: string) => {
    setShownHiddenDays(current => {
      const next = new Set(current);
      if (next.has(date)) {
        next.delete(date);
      } else {
        next.add(date);
      }
      return next;
    });
  }, []);

  const handleRetrySchedule = useCallback(() => {
    setScheduleRequestId(id => id + 1);
  }, []);

  const hasNarrowedFilters = activeFilterLabels.length > 0;
  const showEmptyState = !loading && !error && displaySchedule.length === 0;

  return (
    <div
      className={`app-container ${isLightTheme ? 'app-container--light' : 'app-container--dark'}`}
      style={appContainerStyle}
      onTouchStart={handleScheduleTouchStart}
      onTouchEnd={handleScheduleTouchEnd}
      onTouchCancel={handleScheduleTouchCancel}
    >
      {showMenu && (
        <div className="app-chrome" ref={chromeRef}>
          <AppHeader
            isLightTheme={isLightTheme}
            onToggleTheme={handleToggleTheme}
            useLocalTime={useLocalTime}
            onToggleTime={handleToggleTime}
            viewMode={viewMode}
            onToggleViewMode={handleToggleViewMode}
            onOpenFilter={handleOpenFilter}
            onOpenSettings={() => setIsSettingsOpen(true)}
            activeFilters={activeFilterLabels}
            onRemoveActiveFilter={removeFilterValue}
            onResetFilters={handleResetFilter}
            contentScale={contentScale}
            onZoomIn={handleZoomIn}
            onZoomOut={handleZoomOut}
            onZoomReset={handleZoomReset}
          />
          {sliderVisible && (
            <DaySlider
              days={dayOptions}
              selectedDate={selectedDay}
              onSelect={setSelectedDay}
              isLightTheme={isLightTheme}
            />
          )}
        </div>
      )}

      <main
        className={`schedule-container ${showMenu ? 'schedule-container--with-menu' : 'schedule-container--without-menu'}`}
      >
        {showMenu && (
          <div className="event-banner">
            <EventLogo isLightTheme={isLightTheme} />
          </div>
        )}
        <div className="schedule-content-zoom" style={scheduleContentStyle}>
          {loading && (
            <div className="loading-state" role="status" aria-live="polite">
              <p className="loading-state__title">BE ON EDGE IS COMING</p>
              <div className="skeleton-grid" aria-hidden="true">
                {[0, 1, 2].map(index => (
                  <div className="skeleton-card" key={index}>
                    <span className="skeleton-card__time" />
                    <span className="skeleton-card__line skeleton-card__line--short" />
                    <span className="skeleton-card__line" />
                    <span className="skeleton-card__line skeleton-card__line--medium" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {error && (
            <div className="error-state" role="alert">
              <p className="error-message">{error}</p>
              <button type="button" className="state-button" onClick={handleRetrySchedule}>
                Повторить
              </button>
            </div>
          )}

          {showEmptyState && (
            <div className="empty-state" role="status">
              <p className="empty-message">
                {endedDays.size > 0 || cancelledDays.size > 0
                  ? 'Все подходящие события завершены или отменены. Покажите скрытые события в блоке нужного дня.'
                  : 'Упс! Ни одна гоночная серия не подходит для установленных отборов'}
              </p>
              {hasNarrowedFilters && (
                <button type="button" className="state-button" onClick={handleResetFilter}>
                  Сбросить фильтры
                </button>
              )}
            </div>
          )}

          {!loading && !error && displaySchedule.length > 0 && (
            viewMode === 'all' ? (
              <div className="schedule-grid">
                {sortedDayEntries.map(([key, rows]) => {
                  const [date, day] = key.split('_');
                  const sortedRows = sortDayRows(rows as DisplayScheduleItem[]);
                  return (
                    <DaySection
                      key={key}
                      date={date}
                      day={day}
                      rows={sortedRows}
                      hiddenCount={hiddenEventCounts[date] || 0}
                      hasEndedEvents={endedDays.has(date)}
                      hasCancelledEvents={cancelledDays.has(date)}
                      areEndedEventsShown={shownHiddenDays.has(date)}
                      onToggleHiddenEvents={() => handleToggleHiddenForDay(date)}
                      isLightTheme={isLightTheme}
                      commentatorSchedule={commentatorSchedule}
                      commentatorScheduleLoading={commentatorScheduleLoading}
                      commentatorScheduleError={commentatorScheduleError}
                    />
                  );
                })}
              </div>
            ) : (
              selectedDayMeta && (
                <div className="schedule-single">
                  <DaySection
                    single
                    date={selectedDayMeta.date}
                    day={selectedDayMeta.dayName}
                    rows={sortedSelectedDayRows}
                    hiddenCount={hiddenEventCounts[selectedDayMeta.date] || 0}
                    hasEndedEvents={endedDays.has(selectedDayMeta.date)}
                    hasCancelledEvents={cancelledDays.has(selectedDayMeta.date)}
                    areEndedEventsShown={shownHiddenDays.has(selectedDayMeta.date)}
                    onToggleHiddenEvents={() => handleToggleHiddenForDay(selectedDayMeta.date)}
                    isLightTheme={isLightTheme}
                    commentatorSchedule={commentatorSchedule}
                    commentatorScheduleLoading={commentatorScheduleLoading}
                    commentatorScheduleError={commentatorScheduleError}
                  />
                </div>
              )
            )
          )}
        </div>
      </main>

      {showMenu && (
        <>
          <BottomNav
            viewMode={viewMode}
            onSelectView={handleToggleViewMode}
            activeFilterCount={activeFilterLabels.length}
            onOpenFilter={handleOpenFilter}
            onOpenSettings={() => setIsSettingsOpen(true)}
          />

          {isSettingsOpen && (
            <SettingsSheet
              isLightTheme={isLightTheme}
              useLocalTime={useLocalTime}
              onToggleTime={handleToggleTime}
              onSetTheme={handleSetTheme}
              contentScale={contentScale}
              onZoomIn={handleZoomIn}
              onZoomOut={handleZoomOut}
              onZoomReset={handleZoomReset}
              onClose={() => setIsSettingsOpen(false)}
            />
          )}

          {isFilterOpen && (
            <FilterPanel
              isLightTheme={isLightTheme}
              lists={filterLists}
              appliedFilters={appliedFilters}
              previewItems={normalizedSchedule}
              onApply={handleApplyFilter}
              onReset={handleResetFilter}
              onClose={handleCloseFilter}
            />
          )}
        </>
      )}
    </div>
  );
}

export default App;
