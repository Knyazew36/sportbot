import type { LocalDb } from '@/shared/db';
import { readFasting } from '@/shared/local/entities/fasting';

import { FastingWidget } from './native-module';
import { fastingWidgetSnapshot } from './snapshot';

// Виджет — не часть экрана: не обновился — приложению это не мешает
const send = (snapshot: string | null) => {
  FastingWidget?.update(snapshot).catch((error: unknown) => {
    if (__DEV__) console.warn('[fasting-widget] не обновили виджет', error);
  });
};

/** Передать виджету режим и идущее голодание из базы телефона */
export const syncFastingWidget = (db: LocalDb): void => {
  if (!FastingWidget) return;
  const fasting = readFasting(db);
  send(fasting ? JSON.stringify(fastingWidgetSnapshot(fasting)) : null);
};

/** Вышли из аккаунта или стёрли гостя — виджет не показывает чужое голодание */
export const resetFastingWidget = (): void => send(null);
