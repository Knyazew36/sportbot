import { DIAL } from './dial';

// Разметка круга: риска на каждый час, цифры — на четвертях суток
export const HOURS = Array.from({ length: 24 }, (_, hour) => hour);
export const LABELS = [0, 6, 12, 18];
export const TICK_RADIUS = DIAL.radius - DIAL.band / 2 - 6;
export const LABEL_RADIUS = DIAL.radius - DIAL.band / 2 - 26;

/** Уже этого окно еды не вмещает значок между краями дуги */
export const EAT_ICON_MIN = 3 * 60;
