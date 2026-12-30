// Утилиты для форматирования текста

/**
 * Форматирует название чемпионата (добавляет точку в конце, если её нет)
 */
export function formatChampionship(championship?: string): string {
  if (!championship) return '';
  const champ = championship.trim();
  return champ.endsWith('.') ? champ : champ + '.';
}

/**
 * Русская форма слова «событие» для числительного.
 */
export function pluralizeEvents(count: number): string {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return 'событие';
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'события';
  return 'событий';
}

/**
 * Форматирует название этапа (убирает точку в конце, если она есть)
 */
export function formatStage(stage?: string): string {
  if (!stage) return '';
  const stageText = stage.trim();
  return stageText.endsWith('.') ? stageText.slice(0, -1) : stageText;
}

