/** Префикс идентификаторов: по нему отличаем свои уведомления от таймера отдыха (rest-timer) и тренировки */
export const PLAN_PREFIX = 'plan:';

export const PLAN_CHANNEL = 'plan-reminders';

/** Насколько вперёд ставим: приложение могут долго не открывать, но бесконечно напоминать незачем */
export const HORIZON_DAYS = 30;

/** iOS держит не больше 64 запланированных — оставляем запас остальным уведомлениям */
export const MAX_PLANNED = 48;

/** Повтор утреннего напоминания — как REMIND_AFTER_MS в кроне бота */
export const REPEAT_AFTER_MS = 2 * 60 * 60 * 1000;

/** Системный диалог сами показываем один раз; дальше — по кнопке в расписании */
export const ASKED_KEY = 'reminders:asked';

/** Таблицы, от которых зависит расписание напоминаний */
export const PLAN_TABLES = new Set(['profile', 'plan_days', 'pauses', 'workouts', 'programs', 'complexes']);

/** Пачку изменений базы (pull пишет построчно) собираем в один пересчёт */
export const REPLAN_DEBOUNCE_MS = 1000;
