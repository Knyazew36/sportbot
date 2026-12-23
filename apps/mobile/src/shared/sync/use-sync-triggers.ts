import { useEffect } from 'react';
import { AppState } from 'react-native';

import { onlineManager } from '@tanstack/react-query';

import type { LocalDb } from '@/shared/db/client';

import { flushPush, runSync } from './engine';
import { SYNC_INTERVAL_MS } from './constants';

/**
 * Когда синк запускается: открыли базу, вернулись в приложение, появилась сеть
 * и раз в пять минут, пока приложение на экране. После входа синк
 * зовёт shared/api/query-client, когда профиль подтвердил, чей токен. В фоне не ходим — ОС всё равно усыпит таймер
 */
export const useSyncTriggers = (db: LocalDb | null) => {
  useEffect(() => {
    if (!db) return;
    const sync = () => void runSync(db);
    sync();

    let timer: ReturnType<typeof setInterval> | null = setInterval(sync, SYNC_INTERVAL_MS);
    const appState = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        sync();
        timer ??= setInterval(sync, SYNC_INTERVAL_MS);
      } else {
        flushPush();
        if (timer) clearInterval(timer);
        timer = null;
      }
    });
    const unsubscribeOnline = onlineManager.subscribe((online) => {
      if (online) sync();
    });

    return () => {
      if (timer) clearInterval(timer);
      appState.remove();
      unsubscribeOnline();
    };
  }, [db]);
};
