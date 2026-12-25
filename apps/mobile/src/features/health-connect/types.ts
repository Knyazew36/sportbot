export type WorkoutHealth = {
  heartRateAvg: number | null;
  heartRateMax: number | null;
  calories: number | null;
};

/** available — можно подключать; update — Health Connect надо поставить или обновить */
export type HealthStatus = 'available' | 'update' | 'unavailable';
