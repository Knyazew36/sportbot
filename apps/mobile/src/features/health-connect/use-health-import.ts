import { useEffect } from 'react';
import { AppState } from 'react-native';

import { useLocalDb } from '@/shared/db';

import { HEALTH_SUPPORTED } from './health-connect';
import { importWorkoutHealth } from './import-health';

/** Дочитать пульс с часов: при открытии и при каждом возвращении в приложение */
export const useHealthImport = () => {
  const db = useLocalDb();

  useEffect(() => {
    if (!db || !HEALTH_SUPPORTED) return;
    void importWorkoutHealth(db);
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void importWorkoutHealth(db);
    });
    return () => subscription.remove();
  }, [db]);
};
