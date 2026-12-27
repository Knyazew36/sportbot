import type { CooldownStretch } from '@sportbot/api/entities/workout';

export const MUSCLE_FORMS = ['мышца', 'мышцы', 'мышц'] as const;

type MuscleCount = { name: string; count: number };

/** Больше строк экран-предложение не вмещает: кнопки в футере должны остаться видны без прокрутки */
export const VISIBLE = 6;

// Мышцы основного блока с числом растяжек на каждую: у растяжки они перечислены через запятую.
// Сначала самые проработанные — на них заминка и рассчитана
export const countMuscles = (stretches: CooldownStretch[]): MuscleCount[] => {
  const counts = new Map<string, number>();
  for (const stretch of stretches)
    for (const raw of stretch.muscles.split(',')) {
      const name = raw.trim().toLowerCase();
      if (name) counts.set(name, (counts.get(name) ?? 0) + 1);
    }
  return [...counts].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count);
};
