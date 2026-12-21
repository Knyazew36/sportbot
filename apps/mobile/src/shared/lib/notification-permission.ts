import {
  AndroidImportance,
  getPermissionsAsync,
  requestPermissionsAsync,
  setNotificationChannelAsync,
} from 'expo-notifications';
import { Linking, Platform } from 'react-native';

/** Канал уведомления тренировки: то же имя, что в modules/workout-live (WorkoutLiveController.CHANNEL_ID) */
const WORKOUT_CHANNEL = 'workout-live';

/** granted — можно показывать; ask — системный диалог ещё покажется; blocked — только через настройки */
export type NotificationAccess = 'granted' | 'ask' | 'blocked';

let inflight: Promise<NotificationAccess> | null = null;

/**
 * На Android 13+ системный диалог разрешения не появится, пока у приложения нет ни одного канала.
 * Нативный модуль создаёт канал только при первом показе — после запроса, поэтому создаём его заранее
 */
const ensureChannel = async () => {
  if (Platform.OS !== 'android') return;
  await setNotificationChannelAsync(WORKOUT_CHANNEL, {
    name: 'Идущая тренировка',
    description: 'Упражнение, подход и отдых на экране блокировки',
    importance: AndroidImportance.LOW,
    showBadge: false,
    enableVibrate: false,
    sound: null,
  });
};

/** Текущее состояние без диалога: зовём при возврате в приложение, пользователь мог включить в настройках */
export const getNotificationAccess = async (): Promise<NotificationAccess> => {
  const current = await getPermissionsAsync();
  if (current.granted) return 'granted';
  return current.canAskAgain ? 'ask' : 'blocked';
};

/**
 * Разрешение на уведомления: «Отдых закончился» и тренировка на экране блокировки.
 * Не запоминает отказ на весь запуск: каждый вызов заново смотрит статус и, если система ещё даёт
 * показать диалог, спрашивает снова. Одновременные вызовы делят один запрос.
 * Отказ не ломает тренировку: просто не будет уведомлений
 */
export const ensureNotificationPermission = (): Promise<NotificationAccess> =>
  (inflight ??= (async () => {
    await ensureChannel().catch(() => {});
    const access = await getNotificationAccess();
    if (access !== 'ask') return access;
    const next = await requestPermissionsAsync();
    if (next.granted) return 'granted';
    return next.canAskAgain ? 'ask' : 'blocked';
  })()
    .catch((): NotificationAccess => 'blocked')
    .finally(() => {
      inflight = null;
    }));

/** Отказали навсегда — системный диалог не покажется, остаётся открыть настройки приложения */
export const openNotificationSettings = () => Linking.openSettings();
