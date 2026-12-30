import { useCallback, useEffect, useState } from 'react';

export type ViewMode = 'all' | 'byDay';

export type Preferences = {
  isLightTheme: boolean;
  useLocalTime: boolean;
  viewMode: ViewMode;
  contentScale: number;
};

export const PREFERENCES_STORAGE_KEY = 'boe:prefs';

export const MIN_CONTENT_SCALE = 0.4;
export const MAX_CONTENT_SCALE = 1;
export const CONTENT_SCALE_STEP = 0.05;

export const DEFAULT_PREFERENCES: Preferences = {
  isLightTheme: false,
  useLocalTime: false,
  viewMode: 'all',
  contentScale: 1,
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const clampScale = (value: number): number => {
  const clamped = Math.min(MAX_CONTENT_SCALE, Math.max(MIN_CONTENT_SCALE, value));
  return Number((Math.round(clamped / CONTENT_SCALE_STEP) * CONTENT_SCALE_STEP).toFixed(2));
};

export const sanitizePreferences = (raw: unknown): Preferences => {
  if (!isRecord(raw)) return { ...DEFAULT_PREFERENCES };

  const isLightTheme = typeof raw.isLightTheme === 'boolean' ? raw.isLightTheme : DEFAULT_PREFERENCES.isLightTheme;
  const useLocalTime = typeof raw.useLocalTime === 'boolean' ? raw.useLocalTime : DEFAULT_PREFERENCES.useLocalTime;
  const viewMode: ViewMode =
    raw.viewMode === 'all' || raw.viewMode === 'byDay' ? raw.viewMode : DEFAULT_PREFERENCES.viewMode;
  const contentScale =
    typeof raw.contentScale === 'number' && Number.isFinite(raw.contentScale)
      ? clampScale(raw.contentScale)
      : DEFAULT_PREFERENCES.contentScale;

  return { isLightTheme, useLocalTime, viewMode, contentScale };
};

const getDefaultStorage = (): Storage | undefined => {
  try {
    return typeof window !== 'undefined' ? window.localStorage : undefined;
  } catch {
    return undefined;
  }
};

export const loadPreferences = (storage: Storage | undefined = getDefaultStorage()): Preferences => {
  if (!storage) return { ...DEFAULT_PREFERENCES };

  try {
    const raw = storage.getItem(PREFERENCES_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PREFERENCES };
    return sanitizePreferences(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_PREFERENCES };
  }
};

export const savePreferences = (
  preferences: Preferences,
  storage: Storage | undefined = getDefaultStorage()
): void => {
  if (!storage) return;

  try {
    storage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(sanitizePreferences(preferences)));
  } catch {
    // Storage can be unavailable in private mode or filled up; preferences still work in memory.
  }
};

export type PreferencesPatch =
  | Partial<Preferences>
  | ((previous: Preferences) => Partial<Preferences>);

export const usePreferences = (storage?: Storage) => {
  const [preferences, setPreferences] = useState<Preferences>(() => loadPreferences(storage));

  useEffect(() => {
    savePreferences(preferences, storage);
  }, [preferences, storage]);

  const updatePreferences = useCallback((patch: PreferencesPatch) => {
    setPreferences(previous => {
      const delta = typeof patch === 'function' ? patch(previous) : patch;
      return sanitizePreferences({ ...previous, ...delta });
    });
  }, []);

  return { preferences, updatePreferences };
};
