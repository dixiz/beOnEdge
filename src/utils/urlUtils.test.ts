import { normalizeExternalUrl } from './urlUtils';

describe('normalizeExternalUrl', () => {
  it('adds https:// to bare domains', () => {
    expect(normalizeExternalUrl('myracepass.com/series/2055/today')).toBe(
      'https://myracepass.com/series/2055/today'
    );
  });

  it('keeps absolute http and https links unchanged', () => {
    expect(normalizeExternalUrl('http://example.com/live')).toBe('http://example.com/live');
    expect(normalizeExternalUrl('https://example.com/live')).toBe('https://example.com/live');
  });

  it('supports protocol-relative links and trims whitespace', () => {
    expect(normalizeExternalUrl('  //example.com/live  ')).toBe('https://example.com/live');
  });

  it('returns null for empty values and the "нет" placeholder', () => {
    expect(normalizeExternalUrl(undefined)).toBeNull();
    expect(normalizeExternalUrl('')).toBeNull();
    expect(normalizeExternalUrl('   ')).toBeNull();
    expect(normalizeExternalUrl('нет')).toBeNull();
    expect(normalizeExternalUrl('Нет')).toBeNull();
  });
});
