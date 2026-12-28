import { useEffect } from 'react';

import { addDatabaseChangeListener } from 'expo-sqlite';
import { AppState } from 'react-native';

import { useLocalDb } from '@/shared/db';
import { syncFastSchedule } from '@/shared/local/entities/fasting';

import { AUTO_START_TABLES, AUTO_START_TICK_MS } from './constants';

/**
 * Отрезки голодания начинаются и заканчиваются сами по расписанию — один на приложение, внутри DbProvider.
 * Проверяем при открытии, раз в минуту, пока приложение на экране, и после изменений профиля
 * (включили режим, пришёл pull). Закрытое приложение догоняет при следующем открытии: начало и конец
 * всё равно ставятся ровно по расписанию
 */
export const FastingAutoStart = () => {
  const db = useLocalDb();

  useEffect(() => {
    if (!db) return;
    const check = () => {
      if (AppState.currentState !== 'active') return;
      try {
        syncFastSchedule(db);
      } catch (error) {
        if (__DEV__) console.warn('[fasting-auto-start] не удалось записать отрезок', error);
      }
    };
    check();
    const timer = setInterval(check, AUTO_START_TICK_MS);
    const changes = addDatabaseChangeListener(({ tableName }) => {
      if (AUTO_START_TABLES.has(tableName)) check();
    });
    const appState = AppState.addEventListener('change', check);
    return () => {
      clearInterval(timer);
      changes.remove();
      appState.remove();
    };
  }, [db]);

  return null;
};
