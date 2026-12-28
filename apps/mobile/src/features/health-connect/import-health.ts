import { and, gte, inArray } from 'drizzle-orm';

import type { LocalDb } from '@/shared/db/client';
import { META_KEYS, readMeta } from '@/shared/db/meta';
import { workouts } from '@/shared/db/schema';
import { DONE_STATUSES, saveWorkoutHealth } from '@/shared/local/entities/workout';

import { LOOKBACK_DAYS } from './constants';
import { hasHealthAccess, healthStatus, readHeartSamples, readWorkoutHealth } from './health-connect';
import type { HealthReport } from './health-report';

const DAY_MS = 24 * 60 * 60_000;
const LOOKBACK_MS = LOOKBACK_DAYS * DAY_MS;
/** Свежую тренировку перечитываем и с данными: часы досылают замеры частями */
const RECHECK_MS = DAY_MS;
const MIN_WINDOW_MS = 60_000;
/** Длиннее — тренировку забыли закрыть, в такое окно попал бы весь день */
const MAX_WINDOW_MS = 6 * 60 * 60_000;

type WorkoutRow = typeof workouts.$inferSelect;

const recentWorkouts = (db: LocalDb): WorkoutRow[] =>
  db
    .select()
    .from(workouts)
    .where(and(inArray(workouts.status, [...DONE_STATUSES]), gte(workouts.startedAt, new Date(Date.now() - LOOKBACK_MS).toISOString())))
    .all();

/** Окно, за которое читаем пульс тренировки; null — по времени тренировки читать нечего */
const windowOf = (row: WorkoutRow): { from: string; to: string } | null => {
  if (!row.finishedAt) return null;
  const end = Math.max(Date.parse(row.finishedAt), row.cooldownFinishedAt ? Date.parse(row.cooldownFinishedAt) : 0);
  const length = end - Date.parse(row.startedAt);
  // Добавленная вручную прошедшая тренировка времени не имеет — отсекается здесь
  if (length < MIN_WINDOW_MS || length > MAX_WINDOW_MS) return null;
  return { from: row.startedAt, to: new Date(end).toISOString() };
};

/** force — перечитать и те тренировки, где пульс уже есть. Возвращает текст последней ошибки чтения */
const readInto = async (db: LocalDb, rows: WorkoutRow[], force: boolean): Promise<string | null> => {
  let failure: string | null = null;
  for (const row of rows) {
    const range = windowOf(row);
    if (!range) continue;
    if (!force && row.heartRateAvg !== null && Date.now() - Date.parse(range.to) > RECHECK_MS) continue;
    // Сбой на одной тренировке не должен оставлять без пульса все следующие
    try {
      saveWorkoutHealth(db, row.clientId, await readWorkoutHealth(range.from, range.to));
    } catch (error) {
      console.warn(`[health] не удалось прочитать пульс тренировки ${row.clientId}`, error);
      failure = error instanceof Error ? error.message : String(error);
    }
  }
  return failure;
};

const run = async (db: LocalDb) => {
  if (readMeta(db, META_KEYS.healthEnabled) !== '1' || !(await hasHealthAccess())) return;
  await readInto(db, recentWorkouts(db), false);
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

/** Синхронизация по кнопке: перечитывает все тренировки за период и рассказывает, что нашлось */
export const checkWorkoutHealth = async (db: LocalDb): Promise<HealthReport> => {
  await running;
  const report: HealthReport = {
    available: (await healthStatus()) === 'available',
    access: await hasHealthAccess(),
    enabled: readMeta(db, META_KEYS.healthEnabled) === '1',
    samples: null,
    workouts: 0,
    timed: 0,
    linked: 0,
    failure: null,
  };
  const rows = recentWorkouts(db);
  report.workouts = rows.length;
  report.timed = rows.filter((row) => windowOf(row)).length;
  if (report.access) {
    report.samples = await readHeartSamples(new Date(Date.now() - LOOKBACK_MS).toISOString(), new Date().toISOString());
    if (report.enabled) report.failure = await readInto(db, rows, true);
  }
  report.linked = recentWorkouts(db).filter((row) => row.heartRateAvg !== null).length;
  return report;
};
