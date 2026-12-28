import {
  FAST_MAX_MINUTES,
  FAST_MIN_MINUTES,
  FAST_STEP_MINUTES,
  fromDayMinutes,
  MINUTES_IN_DAY,
  toDayMinutes,
  wrapDay,
} from '@sportbot/api/entities/fasting';

/** Период голода на круге суток: начало и длина */
export type FastWindow = { start: string; minutes: number };

// Геометрия круга в единицах viewBox: полночь сверху, время идёт по часовой стрелке
export const DIAL = { size: 300, center: 150, radius: 116, band: 36 } as const;

const TAU = Math.PI * 2;

const snap = (minutes: number) => Math.round(minutes / FAST_STEP_MINUTES) * FAST_STEP_MINUTES;

export const dialPoint = (minutes: number, radius: number = DIAL.radius) => {
  const angle = (minutes / MINUTES_IN_DAY) * TAU - Math.PI / 2;
  return { x: DIAL.center + Math.cos(angle) * radius, y: DIAL.center + Math.sin(angle) * radius };
};

/** Время суток под точкой: координаты от центра круга, масштаб не важен */
export const dialMinutes = (dx: number, dy: number): number =>
  wrapDay(((Math.atan2(dy, dx) + Math.PI / 2) / TAU) * MINUTES_IN_DAY);

/** Дуга периода по часовой стрелке от начала */
export const dialArc = (startMinutes: number, lengthMinutes: number): string => {
  const from = dialPoint(startMinutes);
  const to = dialPoint(startMinutes + lengthMinutes);
  const large = lengthMinutes > MINUTES_IN_DAY / 2 ? 1 : 0;
  return `M ${from.x} ${from.y} A ${DIAL.radius} ${DIAL.radius} 0 ${large} 1 ${to.x} ${to.y}`;
};

const allowed = (minutes: number) => minutes >= FAST_MIN_MINUTES && minutes <= FAST_MAX_MINUTES;

// Край упёрся в границу длины — остаёмся на месте: зажим к границе перекидывал бы дугу через весь круг,
// когда палец проходит мимо второго края

/** Тянем начало: конец стоит, меняется длина */
export const moveWindowStart = (value: FastWindow, at: number): FastWindow => {
  const end = toDayMinutes(value.start) + value.minutes;
  const start = snap(at);
  const minutes = wrapDay(end - start);
  return allowed(minutes) ? { start: fromDayMinutes(start), minutes } : value;
};

/** Тянем конец: начало стоит, меняется длина */
export const moveWindowEnd = (value: FastWindow, at: number): FastWindow => {
  const minutes = wrapDay(snap(at) - toDayMinutes(value.start));
  return allowed(minutes) ? { ...value, minutes } : value;
};

/** Тянем дугу: период едет целиком, длина прежняя */
export const shiftWindow = (origin: FastWindow, deltaMinutes: number): FastWindow => ({
  ...origin,
  start: fromDayMinutes(snap(toDayMinutes(origin.start) + deltaMinutes)),
});

/** Шаг для одного из краёв: действия экранного диктора «больше» и «меньше» */
export const nudgeWindow = (value: FastWindow, edge: 'start' | 'end', step: number): FastWindow => {
  const start = toDayMinutes(value.start);
  return edge === 'start'
    ? moveWindowStart(value, start + step * FAST_STEP_MINUTES)
    : moveWindowEnd(value, start + value.minutes + step * FAST_STEP_MINUTES);
};

export const sameWindow = (a: FastWindow, b: FastWindow) => a.start === b.start && a.minutes === b.minutes;
