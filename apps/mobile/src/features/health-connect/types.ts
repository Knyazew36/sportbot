export type WorkoutHealth = {
  heartRateAvg: number | null;
  heartRateMax: number | null;
  calories: number | null;
};

/** Замеры пульса за период: сколько и какие приложения их записали (имена пакетов) */
export type HeartSamples = { count: number; sources: string[] };

/** available — можно подключать; update — Health Connect надо поставить или обновить */
export type HealthStatus = 'available' | 'update' | 'unavailable';
