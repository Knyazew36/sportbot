import { useEffect } from 'react';

import { addDatabaseChangeListener } from 'expo-sqlite';
import { AppState } from 'react-native';

import { useLocalDb } from '@/shared/db';

import { WIDGET_DEBOUNCE_MS, WIDGET_TABLES } from './model/constants';
import { syncFastingWidget } from './model/sync';

/** Виджет рабочего стола (Android) показывает то же, что экран голодания — один на приложение, внутри DbProvider */
export const FastingWidgetSync = () => {
  const db = useLocalDb();

  useEffect(() => {
    if (!db) return;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const sync = () => {
      timer = null;
      try {
        syncFastingWidget(db);
      } catch (error) {
        if (__DEV__) console.warn('[fasting-widget] не прочитали режим', error);
      }
    };
    const later = () => {
      timer ??= setTimeout(sync, WIDGET_DEBOUNCE_MS);
    };
    sync();
    const changes = addDatabaseChangeListener(({ tableName }) => {
      if (WIDGET_TABLES.has(tableName)) later();
    });
    // Возврат в приложение: виджет мог отстать, пока процесс спал
    const appState = AppState.addEventListener('change', (state) => {
      if (state === 'active') later();
    });
    return () => {
      changes.remove();
      appState.remove();
      if (timer) clearTimeout(timer);
    };
  }, [db]);

  return null;
};
