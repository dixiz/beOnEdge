import React, { useId, useMemo, useRef, useState } from 'react';
import Modal from './ui/Modal';
import {
  FILTER_KEYS,
  FilterKey,
  FilterableScheduleItem,
  filterSchedule,
  isFilterNarrowed,
  normalizeFilters,
  ScheduleFilters,
  toggleAllValues,
  toggleFilterValue,
} from '../utils/scheduleFilters';
import { getDayOfWeekFromDate } from '../utils/dateUtils';
import { pluralizeEvents } from '../utils/textUtils';
import { PRIORITY_SERIES } from '../constants';
import './FilterPanel.css';

type FilterPanelProps = {
  isLightTheme: boolean;
  lists: ScheduleFilters;
  appliedFilters: ScheduleFilters;
  previewItems: FilterableScheduleItem[];
  onApply: (filters: ScheduleFilters) => void;
  onReset: () => void;
  onClose: () => void;
};

const CATEGORY_CONFIG: Record<FilterKey, { tab: string; all: string; placeholder: string }> = {
  series: { tab: 'Серии', all: 'Все серии', placeholder: 'Поиск по сериям' },
  days: { tab: 'Дни', all: 'Все дни', placeholder: 'Поиск по датам' },
  tracks: { tab: 'Трассы', all: 'Все трассы', placeholder: 'Поиск по трассам' },
  commentators: { tab: 'Комментаторы', all: 'Все комментаторы', placeholder: 'Поиск по комментаторам' },
};

const formatOptionLabel = (key: FilterKey, value: string): string => {
  if (key !== 'days') return value;
  return `${value.slice(0, 2)}.${value.slice(3, 5)}.${value.slice(-2)}, ${getDayOfWeekFromDate(value)}`;
};

type FilterOptionProps = {
  checked: boolean;
  label: string;
  onChange: () => void;
  count?: number;
  tag?: string;
  className?: string;
};

const FilterOption: React.FC<FilterOptionProps> = ({
  checked,
  label,
  onChange,
  count,
  tag,
  className,
}) => (
  <label className={`filter-option ${className ?? ''}`}>
    <input type="checkbox" checked={checked} onChange={onChange} />
    <span className="filter-option__check" aria-hidden="true" />
    <span className="filter-option__text">{label}</span>
    {count !== undefined && (
      <span className="filter-option__count" aria-hidden="true">{count}</span>
    )}
    {tag && <span className="filter-option__tag">{tag}</span>}
  </label>
);

const clearQueries = (): Record<FilterKey, string> => ({
  series: '',
  days: '',
  tracks: '',
  commentators: '',
});

const FilterPanel: React.FC<FilterPanelProps> = ({
  isLightTheme,
  lists,
  appliedFilters,
  previewItems,
  onApply,
  onReset,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<FilterKey>('series');
  const [selection, setSelection] = useState<ScheduleFilters>(() =>
    normalizeFilters(appliedFilters, lists)
  );
  const [queries, setQueries] = useState<Record<FilterKey, string>>(clearQueries);
  const tabRefs = useRef<Record<FilterKey, HTMLButtonElement | null>>({
    series: null,
    days: null,
    tracks: null,
    commentators: null,
  });
  const searchId = useId();

  const previewCount = useMemo(
    () => filterSchedule(previewItems, selection, lists).length,
    [previewItems, selection, lists]
  );

  const activeItems = lists[activeTab];
  const activeConfig = CATEGORY_CONFIG[activeTab];
  const activeQuery = queries[activeTab].trim().toLowerCase();
  const showSearch = activeItems.length > 8;

  const visibleItems = useMemo(() => {
    if (!activeQuery) return activeItems;
    return activeItems.filter(item =>
      formatOptionLabel(activeTab, item).toLowerCase().includes(activeQuery)
    );
  }, [activeItems, activeQuery, activeTab]);

  const handleTabKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex: number | null = null;

    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      nextIndex = (index + 1) % FILTER_KEYS.length;
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      nextIndex = (index - 1 + FILTER_KEYS.length) % FILTER_KEYS.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = FILTER_KEYS.length - 1;
    }

    if (nextIndex === null) return;
    event.preventDefault();
    const nextKey = FILTER_KEYS[nextIndex];
    setActiveTab(nextKey);
    tabRefs.current[nextKey]?.focus();
  };

  const handleToggleItem = (key: FilterKey, value: string) => {
    setSelection(previous => ({
      ...previous,
      [key]: toggleFilterValue(previous[key], lists[key], value),
    }));
  };

  const handleToggleAll = (key: FilterKey) => {
    setSelection(previous => ({ ...previous, [key]: toggleAllValues(previous[key], lists[key]) }));
  };

  const handleQueryChange = (value: string) => {
    setQueries(previous => ({ ...previous, [activeTab]: value }));
  };

  const totalCount = activeItems.length;
  const selectedCount = selection[activeTab].length;
  const allSelected = totalCount > 0 && selectedCount >= totalCount;
  const selectedSet = useMemo(() => new Set(selection[activeTab]), [selection, activeTab]);
  const hasAnySelection = FILTER_KEYS.some(key => selection[key].length > 0);
  const canApply = hasAnySelection && previewCount > 0;
  const counterLabel = allSelected
    ? `Выбраны все · ${totalCount}`
    : selectedCount === 0
      ? 'Ничего не выбрано'
      : `Выбрано ${selectedCount} из ${totalCount}`;
  const applyLabel = !hasAnySelection
    ? 'Показать'
    : previewCount > 0
      ? `Показать ${previewCount} ${pluralizeEvents(previewCount)}`
      : 'Ничего не найдено';

  return (
    <Modal
      title="Фильтры"
      onClose={onClose}
      variant="sheet"
      theme={isLightTheme ? 'light' : 'dark'}
      className="filter-panel"
      bodyClassName="filter-panel__body"
      footer={
        <>
          <button type="button" className="filter-panel__reset" onClick={onReset}>
            Сбросить
          </button>
          <button
            type="button"
            className="filter-panel__apply"
            onClick={() => onApply(selection)}
            disabled={!canApply}
          >
            {applyLabel}
          </button>
        </>
      }
    >
      <div className="filter-panel__tabs" role="tablist" aria-label="Категории фильтров">
        {FILTER_KEYS.map((key, index) => {
          const isActive = key === activeTab;
          const narrowed = isFilterNarrowed(selection[key], lists[key]);
          return (
            <button
              key={key}
              ref={element => {
                tabRefs.current[key] = element;
              }}
              type="button"
              role="tab"
              id={`filter-tab-${key}`}
              aria-selected={isActive}
              aria-controls={`filter-tabpanel-${key}`}
              tabIndex={isActive ? 0 : -1}
              className={`filter-panel__tab ${isActive ? 'filter-panel__tab--active' : ''}`}
              onClick={() => setActiveTab(key)}
              onKeyDown={event => handleTabKeyDown(event, index)}
            >
              {CATEGORY_CONFIG[key].tab}
              {narrowed && <span className="filter-panel__tab-dot" aria-hidden="true" />}
            </button>
          );
        })}
      </div>

      <div className="filter-panel__meta">
        <span className="filter-panel__counter" aria-live="polite">
          {counterLabel}
        </span>
        {showSearch && (
          <div className="filter-panel__search">
            <label htmlFor={searchId} className="sr-only">
              {activeConfig.placeholder}
            </label>
            <input
              id={searchId}
              type="search"
              value={queries[activeTab]}
              onChange={event => handleQueryChange(event.target.value)}
              placeholder={activeConfig.placeholder}
              autoComplete="off"
            />
          </div>
        )}
      </div>

      <div
        className="filter-panel__list"
        role="tabpanel"
        id={`filter-tabpanel-${activeTab}`}
        aria-labelledby={`filter-tab-${activeTab}`}
      >
        <FilterOption
          checked={allSelected}
          label={activeConfig.all}
          count={totalCount}
          className="filter-option--all"
          onChange={() => handleToggleAll(activeTab)}
        />

        {visibleItems.map(item => {
          const isPriority = activeTab === 'series' && PRIORITY_SERIES.includes(item);
          return (
            <FilterOption
              key={item}
              checked={selectedSet.has(item)}
              label={formatOptionLabel(activeTab, item)}
              tag={isPriority ? 'ТОП' : undefined}
              className={isPriority ? 'filter-option--priority' : undefined}
              onChange={() => handleToggleItem(activeTab, item)}
            />
          );
        })}

        {visibleItems.length === 0 && (
          <p className="filter-panel__empty">Ничего не найдено. Измените запрос.</p>
        )}
      </div>

      {!hasAnySelection && (
        <p className="filter-panel__hint" role="status">
          Выберите хотя бы одно значение, чтобы применить фильтр.
        </p>
      )}

      {hasAnySelection && previewCount === 0 && (
        <p className="filter-panel__hint" role="status">
          Под выбранные фильтры ничего не попадает. Измените выбор или нажмите «Сбросить».
        </p>
      )}
    </Modal>
  );
};

export default FilterPanel;
