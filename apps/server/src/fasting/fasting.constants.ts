/** Границы цели без еды, мин — те же, что на круге настройки (packages/api, entities/fasting). */
export const FAST_MIN_MINUTES = 12 * 60;
export const FAST_MAX_MINUTES = 23 * 60;

/** За сколько минут до конца окна еды можно напомнить; 0 — не надо. */
export const FAST_REMIND_BEFORE = [0, 15, 30, 60];

/** Дольше трёх суток запись — это забытый таймер, а не голодание. */
export const FAST_MAX_DURATION_MS = 72 * 60 * 60 * 1000;

/** Часы телефона могут спешить: начало чуть в будущем не отклоняем. */
export const FAST_CLOCK_SKEW_MS = 5 * 60 * 1000;

/** Напоминание опоздало больше чем на час (простой сервера) — уже не шлём. */
export const FAST_REMIND_LATE_MINUTES = 60;
