import { MINUTES_IN_DAY } from '@sportbot/api/entities/fasting';

import { DIAL } from './dial';

/** За что взялись: край дуги или сама дуга */
export type Grip = 'start' | 'end' | 'arc';

/** Радиус цели нажатия у края, единицы viewBox: на круге в 320px это 44pt в поперечнике с запасом */
const HANDLE_HIT = 26;
/** Запас по обе стороны полосы дуги: палец шире полосы */
const BAND_SLOP = 8;

const TAU = Math.PI * 2;
const { size, center, radius, band } = DIAL;

/** Время суток под пальцем — dialMinutes для UI-потока: x, y внутри круга со стороной box, px */
export const touchMinutes = (x: number, y: number, box: number): number => {
  'worklet';
  const at = ((Math.atan2(y - box / 2, x - box / 2) + Math.PI / 2) / TAU) * MINUTES_IN_DAY;
  return ((at % MINUTES_IN_DAY) + MINUTES_IN_DAY) % MINUTES_IN_DAY;
};

/**
 * Что под пальцем. Считается в UI-потоке до того, как жест активируется: мимо дуги и краёв жест проваливается,
 * и экран под кругом прокручивается как обычно. Поэтому ворклет и своя тригонометрия, а не функции dial.ts
 * @param x координаты касания внутри круга, px
 * @param box сторона круга на экране, px
 * @param start начало голода, минуты суток
 * @param minutes длина голода
 */
export const dialGrip = (x: number, y: number, box: number, start: number, minutes: number): Grip | null => {
  'worklet';
  if (box <= 0) return null;
  const px = (x / box) * size;
  const py = (y / box) * size;

  const distanceTo = (at: number) => {
    const angle = (at / MINUTES_IN_DAY) * TAU - Math.PI / 2;
    return Math.hypot(px - (center + Math.cos(angle) * radius), py - (center + Math.sin(angle) * radius));
  };
  const toStart = distanceTo(start);
  const toEnd = distanceTo(start + minutes);
  // При 23 часах края почти сходятся — берём ближний
  if (Math.min(toStart, toEnd) <= HANDLE_HIT) return toStart <= toEnd ? 'start' : 'end';

  if (Math.abs(Math.hypot(px - center, py - center) - radius) > band / 2 + BAND_SLOP) return null;
  const along = (((touchMinutes(x, y, box) - start) % MINUTES_IN_DAY) + MINUTES_IN_DAY) % MINUTES_IN_DAY;
  return along <= minutes ? 'arc' : null;
};
