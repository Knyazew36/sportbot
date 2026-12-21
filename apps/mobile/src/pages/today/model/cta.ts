import type { Href } from 'expo-router';

import type { DayToday } from '@sportbot/api/entities/day';

import { ROUTES } from '@/shared/config/routes';

/** Либо переход (href), либо выбор тренировки шторкой (pick) */
export type Cta = { label: string; variant?: 'success' } & ({ href: Href; pick?: never } | { pick: true; href?: never });

const startWorkout = (complexId: number): Href => ({
  pathname: ROUTES.WORKOUT,
  params: { complexId: String(complexId) },
});

/** Главное действие дня у большого пальца. Заминку предлагает только итог тренировки, на главной её нет */
export const dayCta = (day: DayToday): Cta | null => {
  if (day.state === 'TRAINING' && day.complex)
    return { label: 'Начать', href: startWorkout(day.complex.id), variant: 'success' };
  // Внеплановая тренировка в день отдыха (7.2) — зелёная; какую именно, спрашиваем
  if (day.state === 'REST' && day.complexes.length) return { label: 'Потренироваться', pick: true, variant: 'success' };
  if (day.state === 'IN_PROGRESS') return { label: 'Продолжить', href: ROUTES.WORKOUT };
  // Пропуск ещё можно закрыть: тренировка сегодня сама снимет отметку (business-tz, 7.2)
  if (day.state === 'MISSED' && day.complexes.length) return { label: 'Потренироваться', pick: true, variant: 'success' };
  return null;
};

export const workoutHref = startWorkout;
