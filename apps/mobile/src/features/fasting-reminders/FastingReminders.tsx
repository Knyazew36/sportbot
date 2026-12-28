import { useEffect } from 'react';

import { addDatabaseChangeListener } from 'expo-sqlite';
import { AppState } from 'react-native';

import { useLinkState } from '@sportbot/api/entities/link';

import { useIsGuest } from '@/shared/api';
import { useLocalDb } from '@/shared/db';

import { FAST_TABLES, REPLAN_DEBOUNCE_MS } from './constants';
import { readFastingReminders } from './read-fasting-reminders';
import { syncFastingReminders } from './schedule';

/** botLinked: undefined — ещё не знаем, уже запланированное не трогаем */
const useReplan = (botLinked: boolean | undefined) => {
  const db = useLocalDb();

  useEffect(() => {
    if (!db || botLinked === undefined) return;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const replan = () => {
      timer = null;
      try {
        // Привязан мессенджер — напоминает бот, свои снимаем
        syncFastingReminders(botLinked ? [] : readFastingReminders(db));
      } catch (error) {
        if (__DEV__) console.warn('[fasting-reminders] не прочитали режим', error);
      }
    };
    const later = () => {
      timer ??= setTimeout(replan, REPLAN_DEBOUNCE_MS);
    };
    replan();
    const changes = addDatabaseChangeListener(({ tableName }) => {
      if (FAST_TABLES.has(tableName)) later();
    });
    const appState = AppState.addEventListener('change', (state) => {
      if (state === 'active') later();
    });
    return () => {
      changes.remove();
      appState.remove();
      if (timer) clearTimeout(timer);
    };
  }, [db, botLinked]);
};

const GuestReminders = () => {
  useReplan(false);
  return null;
};

// Привязки из кеша запросов: без сети берётся последний ответ сервера
const AccountReminders = () => {
  const { data } = useLinkState();
  useReplan(data && data.linked.length > 0);
  return null;
};

/** Локальные напоминания о голодании — один на приложение, внутри DbProvider */
export const FastingReminders = () => (useIsGuest() ? <GuestReminders /> : <AccountReminders />);
