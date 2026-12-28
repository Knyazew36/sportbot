import { useEffect } from 'react';

import { addDatabaseChangeListener } from 'expo-sqlite';
import { AppState } from 'react-native';

import { useLocalDb } from '@/shared/db';
import { autoStartFast } from '@/shared/local/entities/fasting';

import { AUTO_START_TABLES, AUTO_START_TICK_MS } from './constants';

/**
 * Голодание начинается само по расписанию — один на приложение, внутри DbProvider.
 * Проверяем при открытии, раз в минуту, пока приложение на экране, и после изменений профиля
 * (включили режим, пришёл pull). Закрытое приложение догоняет при следующем открытии: начало всё равно
 * ставится ровно по расписанию
 */
export const FastingAutoStart = () => {
  const db = useLocalDb();

  useEffect(() => {
    if (!db) return;
    const check = () => {
      if (AppState.currentState !== 'active') return;
      try {
        autoStartFast(db);
      } catch (error) {
        if (__DEV__) console.warn('[fasting-auto-start] не удалось начать голодание', error);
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
