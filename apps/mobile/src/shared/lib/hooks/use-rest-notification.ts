import { useEffect, useRef, useState } from 'react';
import * as Notifications from 'expo-notifications';
import { SchedulableTriggerInputTypes } from 'expo-notifications';
import { AppState } from 'react-native';

const NOTIFICATION_ID = 'rest-timer';

type TimerLike = { status: 'idle' | 'running' | 'paused'; endsAt: number | null };

/** Снимает и запланированное, и уже показанное уведомление отдыха: cancelScheduled показанное не трогает */
const clearRestNotification = () => {
  Notifications.cancelScheduledNotificationAsync(NOTIFICATION_ID).catch(() => {});
  Notifications.dismissNotificationAsync(NOTIFICATION_ID).catch(() => {});
};

/**
 * Локальное уведомление «отдых закончился»: ставится, когда таймер отдыха идёт и приложение в фоне,
 * отменяется при паузе/сбросе/возврате в приложение. Сдвинули конец отдыха (кнопка «+30 с» в уведомлении) —
 * переставляем на новое время
 */
export const useRestNotification = (timer: TimerLike | undefined) => {
  const [active, setActive] = useState(AppState.currentState === 'active');
  // На какой конец отдыха уведомление уже стоит
  const scheduledFor = useRef<number | null>(null);

  useEffect(() => {
    const appState = AppState.addEventListener('change', (next) => setActive(next === 'active'));
    return () => appState.remove();
  }, []);

  const endsAt = timer?.status === 'running' ? timer.endsAt : null;

  // Уход с экрана тренировки: ни запланированное, ни уже показанное уведомление больше не нужны
  useEffect(
    () => () => {
      clearRestNotification();
      scheduledFor.current = null;
    },
    [],
  );

  useEffect(() => {
    // Человек в приложении или отдых сброшен/на паузе: и запланированное, и висящее в шторке не нужны.
    // Показанное снимаем всегда, а не только при scheduledFor: после перезапуска ref пуст, а уведомление в шторке осталось
    if (active || endsAt === null) {
      clearRestNotification();
      scheduledFor.current = null;
      return;
    }
    // Отдых уже кончился, пока приложение в фоне: уведомление сработало, его не трогаем
    if (endsAt <= Date.now()) return;
    if (scheduledFor.current === endsAt) return;
    // Тот же identifier: новое расписание заменяет прежнее
    Notifications.scheduleNotificationAsync({
      identifier: NOTIFICATION_ID,
      content: {
        title: 'Отдых закончился',
        body: 'Пора к следующему подходу',
        sound: true,
      },
      trigger: { type: SchedulableTriggerInputTypes.DATE, date: new Date(endsAt) },
    }).catch(() => {});
    scheduledFor.current = endsAt;
  }, [active, endsAt]);
};
