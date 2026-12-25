import { and, gte, inArray } from 'drizzle-orm';

import type { LocalDb } from '@/shared/db/client';
import { META_KEYS, readMeta } from '@/shared/db/meta';
import { workouts } from '@/shared/db/schema';
import { DONE_STATUSES, saveWorkoutHealth } from '@/shared/local/entities/workout';

import { hasHealthAccess, readWorkoutHealth } from './health-connect';

const DAY_MS = 24 * 60 * 60_000;
/** Насколько назад ищем тренировки без данных часов */
const LOOKBACK_MS = 7 * DAY_MS;
/** Свежую тренировку перечитываем и с данными: часы досылают замеры частями */
const RECHECK_MS = DAY_MS;
const MIN_WINDOW_MS = 60_000;
/** Длиннее — тренировку забыли закрыть, в такое окно попал бы весь день */
const MAX_WINDOW_MS = 6 * 60 * 60_000;

const run = async (db: LocalDb) => {
  if (readMeta(db, META_KEYS.healthEnabled) !== '1' || !(await hasHealthAccess())) return;
  const rows = db
    .select()
    .from(workouts)
    .where(and(inArray(workouts.status, [...DONE_STATUSES]), gte(workouts.startedAt, new Date(Date.now() - LOOKBACK_MS).toISOString())))
    .all();

  for (const row of rows) {
    if (!row.finishedAt) continue;
    const finished = Date.parse(row.finishedAt);
    if (row.heartRateAvg !== null && Date.now() - finished > RECHECK_MS) continue;
    const end = Math.max(finished, row.cooldownFinishedAt ? Date.parse(row.cooldownFinishedAt) : 0);
    const length = end - Date.parse(row.startedAt);
    // Добавленная вручную прошедшая тренировка времени не имеет — отсекается здесь
    if (length < MIN_WINDOW_MS || length > MAX_WINDOW_MS) continue;
    saveWorkoutHealth(db, row.clientId, await readWorkoutHealth(row.startedAt, new Date(end).toISOString()));
  }
};

let running: Promise<void> | null = null;

/** Дочитать данные часов для недавних тренировок. Фоновое дело: ошибка не мешает приложению */
export const importWorkoutHealth = (db: LocalDb): Promise<void> => {
  running ??= run(db)
    .catch((error: unknown) => console.warn('[health] не удалось прочитать Health Connect', error))
    .finally(() => {
      running = null;
    });
  return running;
};
