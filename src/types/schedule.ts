import { WeatherForecastPoint } from './weather';

export interface ScheduleItem {
  Live?: string;     // флаг "в эфире" (опционально)
  Ended?: string;    // флаг "завершено" (опционально)
  Delay?: string;    // флаг "задержка" (опционально)
  Cancel?: string;   // флаг "отменено" (опционально)
  date: string;
  day: string;
  time: string;
  championship: string;
  stage?: string;
  place: string;
  session: string;
  PC?: string;  // флаг публикации события и иконки монитора
  Channel0?: string; // общий флаг для Telegram 1 и BCU1
  Channel1?: string; // общий флаг для Telegram 2 и BCU2
  Channel2?: string; // общий флаг для Telegram 3 и BCU3
  RT?: string; // флаг или значение для RT
  Commentator1?: string; // первый комментатор
  Commentator2?: string; // второй комментатор
  Optionally?: string; // опциональная информация
  Duration?: string; // длительность (опционально)
  LiveTiming?: string; // ссылка на live timing (опционально)
  RuTube?: string; // ссылка на RuTube (опционально)
  VideoLink?: string; // ссылка для иконки VK (опционально)
  Spotter?: string; // ссылка на spotter (опционально)
  weatherForecast?: WeatherForecastPoint[];
}

export interface DisplayScheduleItem extends ScheduleItem {
  displayTime?: string;
  startedLabel?: string;
  isCarryover?: boolean;
}

export interface CommentatorScheduleRow {
  commentator: string;
  slots: boolean[];
}

export interface CommentatorScheduleData {
  times: string[];
  rows: CommentatorScheduleRow[];
}

