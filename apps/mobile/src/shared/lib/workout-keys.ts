import type { DbKey } from '@/shared/db/client';

import { storage } from './storage';

// Ключи MMKV идущей тренировки. id тренировки, созданной на телефоне, — счётчик своей базы:
// без ключа базы гость, аккаунт и база после стирания подхватывали бы чужие таймеры и флаги
let scope: DbKey | '' = '';

/** Ставит DbProvider до того, как под ним что-то прочитает хранилище */
export const setWorkoutKeysScope = (dbKey: DbKey) => {
  scope = dbKey;
};

const NAMES = [
  'rest-timer',
  'warmup-timer',
  'set-stopwatch',
  'workout-picked',
  'warmup-done',
  'warmup-hidden',
  'set-rest-before',
  'round-active',
] as const;

const keyOf = (name: (typeof NAMES)[number]) => (workoutId: number) => `${scope}:${name}-${workoutId}`;

// Только ключи тренировки: под «guest:» лежат и отметки гостевого режима
const keysOf = (dbKey: DbKey) => {
  const pattern = new RegExp(`^${dbKey}:(${NAMES.join('|')})--?\\d+$`);
  return storage.getAllKeys().filter((key) => pattern.test(key));
};

export const removeWorkoutKeys = (dbKey: DbKey): void => keysOf(dbKey).forEach((key) => storage.remove(key));

/**
 * Таймеры и флаги — под ключ другой базы, вместо её прежних. Исходные остаются: повтор после
 * закрытого на середине приложения даст тот же результат. Все значения — строки
 */
export const copyWorkoutKeys = (from: DbKey, to: DbKey): void => {
  removeWorkoutKeys(to);
  for (const key of keysOf(from)) {
    const value = storage.getString(key);
    if (value !== undefined) storage.set(`${to}${key.slice(String(from).length)}`, value);
  }
};

export const restTimerKey = keyOf('rest-timer');
export const warmupTimerKey = keyOf('warmup-timer');
export const stopwatchKey = keyOf('set-stopwatch');
export const pickedKey = keyOf('workout-picked');
export const warmupDoneKey = keyOf('warmup-done');
export const warmupHiddenKey = keyOf('warmup-hidden');
export const restBeforeSetKey = keyOf('set-rest-before');
export const roundActiveKey = keyOf('round-active');
