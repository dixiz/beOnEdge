import { act, renderHook } from '@testing-library/react';
import {
  DEFAULT_PREFERENCES,
  loadPreferences,
  PREFERENCES_STORAGE_KEY,
  savePreferences,
  sanitizePreferences,
  usePreferences,
} from './usePreferences';

const createStorage = () => {
  const data = new Map<string, string>();
  return {
    getItem: (key: string) => (data.has(key) ? (data.get(key) as string) : null),
    setItem: (key: string, value: string) => {
      data.set(key, value);
    },
    removeItem: (key: string) => {
      data.delete(key);
    },
    clear: () => data.clear(),
    key: () => null,
    length: 0,
  } as Storage;
};

describe('sanitizePreferences', () => {
  it('returns defaults for non-object input', () => {
    expect(sanitizePreferences(null)).toEqual(DEFAULT_PREFERENCES);
    expect(sanitizePreferences('broken')).toEqual(DEFAULT_PREFERENCES);
    expect(sanitizePreferences([])).toEqual(DEFAULT_PREFERENCES);
  });

  it('keeps valid values', () => {
    expect(
      sanitizePreferences({
        isLightTheme: true,
        useLocalTime: true,
        viewMode: 'byDay',
        contentScale: 0.75,
      })
    ).toEqual({ isLightTheme: true, useLocalTime: true, viewMode: 'byDay', contentScale: 0.75 });
  });

  it('replaces invalid fields with defaults', () => {
    expect(
      sanitizePreferences({
        isLightTheme: 'yes',
        useLocalTime: 1,
        viewMode: 'week',
        contentScale: 'big',
      })
    ).toEqual(DEFAULT_PREFERENCES);
  });

  it('clamps the scale to the allowed range and snaps it to the step', () => {
    expect(sanitizePreferences({ contentScale: 5 }).contentScale).toBe(1);
    expect(sanitizePreferences({ contentScale: 0.1 }).contentScale).toBe(0.4);
    expect(sanitizePreferences({ contentScale: 0.73 }).contentScale).toBe(0.75);
  });
});

describe('loadPreferences / savePreferences', () => {
  it('returns defaults when storage is empty', () => {
    expect(loadPreferences(createStorage())).toEqual(DEFAULT_PREFERENCES);
  });

  it('falls back to defaults on broken JSON', () => {
    const storage = createStorage();
    storage.setItem(PREFERENCES_STORAGE_KEY, '{oops');
    expect(loadPreferences(storage)).toEqual(DEFAULT_PREFERENCES);
  });

  it('round-trips saved preferences', () => {
    const storage = createStorage();
    const preferences = { isLightTheme: true, useLocalTime: true, viewMode: 'byDay', contentScale: 0.85 } as const;
    savePreferences(preferences, storage);
    expect(loadPreferences(storage)).toEqual(preferences);
  });

  it('does not throw when storage is unavailable', () => {
    const throwingStorage = {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('blocked');
      },
    } as unknown as Storage;

    expect(loadPreferences(throwingStorage)).toEqual(DEFAULT_PREFERENCES);
    expect(() => savePreferences(DEFAULT_PREFERENCES, throwingStorage)).not.toThrow();
  });
});

describe('usePreferences', () => {
  it('starts with stored values and persists updates', () => {
    const storage = createStorage();
    savePreferences(
      { isLightTheme: true, useLocalTime: true, viewMode: 'byDay', contentScale: 0.9 },
      storage
    );

    const { result } = renderHook(() => usePreferences(storage));
    expect(result.current.preferences.isLightTheme).toBe(true);
    expect(result.current.preferences.contentScale).toBe(0.9);

    act(() => {
      result.current.updatePreferences({ viewMode: 'all' });
    });

    expect(result.current.preferences.viewMode).toBe('all');
    expect(loadPreferences(storage).viewMode).toBe('all');
  });

  it('accepts an updater function and sanitizes the result', () => {
    const storage = createStorage();
    const { result } = renderHook(() => usePreferences(storage));

    act(() => {
      result.current.updatePreferences(prev => ({ contentScale: prev.contentScale + 0.5 }));
    });

    expect(result.current.preferences.contentScale).toBe(1);
  });
});
