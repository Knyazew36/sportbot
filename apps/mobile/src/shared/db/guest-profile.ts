import { zoneTitle } from '@sportbot/api/lib/timezone';

import type { LocalDb } from './client';
import { profile } from './schema';

const DEFAULT_ZONE = 'Europe/Moscow';

/** Имя гостя по умолчанию: в аккаунт оно уехать не должно */
export const GUEST_NAME = 'Гость';

const deviceZone = (): string => Intl.DateTimeFormat().resolvedOptions().timeZone || DEFAULT_ZONE;

/**
 * Профиль гостя — значения по умолчанию из модели SportProfile на сервере.
 * Строка уже есть (гость вернулся) — не трогаем
 */
export const seedGuestProfile = (db: LocalDb): void => {
  if (db.select({ id: profile.id }).from(profile).get()) return;
  const zone = deviceZone();
  const now = new Date().toISOString();
  db.insert(profile)
    .values({
      id: 1,
      displayName: GUEST_NAME,
      timeZone: zone,
      timeZoneTitle: zoneTitle(zone),
      trainingDays: [],
      morningTime: '08:00',
      eveningTime: '20:00',
      // Повтор у гостя выключен: шага про напоминания в его онбординге нет, три уведомления в день — много
      remindersEnabled: false,
      questionsEnabled: true,
      weeklySummaryEnabled: false,
      newsEnabled: true,
      weightAskFrequency: 'OFF',
      onboardingStep: 1,
      currentStreak: 0,
      bestStreak: 0,
      missedInRow: 0,
      showRestTimer: true,
      restSeconds: 90,
      restAutoStart: true,
      timerSound: true,
      timerVibration: true,
      askReserve: true,
      warmupMinutes: 10,
      createdAt: now,
      updatedAt: now,
    })
    .run();
};
