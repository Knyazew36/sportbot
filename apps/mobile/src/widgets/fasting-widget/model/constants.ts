/** Таблицы, от которых зависит виджет: расписание лежит в профиле */
export const WIDGET_TABLES = new Set(['profile']);

/** Пачку изменений базы (pull пишет построчно) собираем в одно обновление */
export const WIDGET_DEBOUNCE_MS = 1000;
