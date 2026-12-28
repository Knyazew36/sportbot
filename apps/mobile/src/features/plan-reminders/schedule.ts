import {
  AndroidImportance,
  cancelScheduledNotificationAsync,
  dismissNotificationAsync,
  getAllScheduledNotificationsAsync,
  getPresentedNotificationsAsync,
  SchedulableTriggerInputTypes,
  scheduleNotificationAsync,
  setNotificationChannelAsync,
} from 'expo-notifications';
import { AppState, Platform } from 'react-native';

import { ensureNotificationPermission, getNotificationAccess } from '@/shared/lib/notification-permission';
import { storage } from '@/shared/lib/storage';

import { ASKED_KEY, PLAN_CHANNEL, PLAN_PREFIX } from './constants';
import type { PlannedReminder } from './read-plan';

// Вызовы по очереди: два пересчёта (или пересчёт и отмена при выходе) не должны перемешаться
let queue: Promise<void> = Promise.resolve();

const askOnce = async () => {
  if (storage.getString(ASKED_KEY) || (await getNotificationAccess()) !== 'ask') return;
  storage.set(ASKED_KEY, '1');
  await ensureNotificationPermission();
};

const apply = async (planned: PlannedReminder[]) => {
  if (Platform.OS === 'android')
    await setNotificationChannelAsync(PLAN_CHANNEL, {
      name: 'Напоминания о тренировках',
      importance: AndroidImportance.DEFAULT,
    });
  if (planned.length) await askOnce();

  const keep = new Set(planned.map((p) => p.id));
  for (const { identifier } of await getAllScheduledNotificationsAsync())
    if (identifier.startsWith(PLAN_PREFIX) && !keep.has(identifier))
      await cancelScheduledNotificationAsync(identifier);

  // Человек уже в приложении — показанные напоминания в шторке больше не нужны
  if (AppState.currentState === 'active')
    for (const { request } of await getPresentedNotificationsAsync())
      if (request.identifier.startsWith(PLAN_PREFIX)) await dismissNotificationAsync(request.identifier);

  // Тот же identifier заменяет прежнее расписание
  for (const { id, at, title, body } of planned)
    await scheduleNotificationAsync({
      identifier: id,
      content: { title, body, sound: true },
      trigger: { type: SchedulableTriggerInputTypes.DATE, date: at, channelId: PLAN_CHANNEL },
    });
};

/** Привести запланированное в соответствие со списком; пустой список — снять всё своё */
export const syncPlanReminders = (planned: PlannedReminder[]): void => {
  queue = queue
    .then(() => apply(planned))
    .catch((error: unknown) => {
      if (__DEV__) console.warn('[reminders] не удалось перепланировать', error);
    });
};
