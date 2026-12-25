// Порт shared/ui/kit/trend-ticks.ts: общая разметка осей для StepChart и BarTrend

// Больше подписей на узком экране (от 375px) не помещается: даты наезжают друг на друга
const MAX_TICKS = 5;

/** Какие даты подписать: первая и последняя всегда, между ними — равномерно, не больше MAX_TICKS */
export const tickIndexes = (count: number) => {
  if (count <= MAX_TICKS) return new Set(Array.from({ length: count }, (_, i) => i));
  return new Set(Array.from({ length: MAX_TICKS }, (_, i) => Math.round((i * (count - 1)) / (MAX_TICKS - 1))));
};

/**
 * Границы шкалы для линии уровня (вес, сила): поле — десятая часть размаха, одно правило для любых единиц.
 * Ровный ряд получает поле от самого значения — иначе линия легла бы на край
 */
export const levelDomain = (values: number[]) => {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const pad = max > min ? (max - min) * 0.1 : Math.max(Math.abs(max) * 0.05, 1);
  return { min, max, low: min - pad, high: max + pad };
};
