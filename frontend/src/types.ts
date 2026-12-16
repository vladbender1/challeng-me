// Форма данных, которую возвращает бэкенд. Подробности в API.md в корне проекта.
export interface Challenge {
  id: number;
  title: string;
  description: string;
  /** Дата старта в формате YYYY-MM-DD */
  startDate: string;
  durationDays: number;
  /** ISO-время создания, выставляет сервер */
  createdAt: string;
}

/** Что клиент отправляет при создании: id и createdAt задаёт сервер */
export type NewChallenge = Pick<Challenge, 'title' | 'description' | 'startDate' | 'durationDays'>;
