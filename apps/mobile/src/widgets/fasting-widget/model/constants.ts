/** Таблицы, от которых зависит виджет: режим в профиле и идущее голодание */
export const WIDGET_TABLES = new Set(['profile', 'fasts']);

/** Пачку изменений базы (pull пишет построчно) собираем в одно обновление */
export const WIDGET_DEBOUNCE_MS = 1000;
