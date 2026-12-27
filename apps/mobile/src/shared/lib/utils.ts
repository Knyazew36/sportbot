import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

// Свои отступы и радиусы темы: без них px-gutter и px-0 (rounded-tile и rounded-full) не считаются конфликтом и остаются оба
const twMerge = extendTailwindMerge({
  extend: {
    theme: { spacing: ['gutter', 'inset'], radius: ['tile', 'hero', 'key', 'key-cap', 'inner', 'field', 'sheet'] },
  },
});

// Склейка классов с разрешением конфликтов — как cn во фронте и в React Native Reusables
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Список по строкам из n элементов: сетка кнопок в RN — ряды с flex-1, CSS grid тут нет */
export const chunk = <T>(items: readonly T[], size: number): T[][] => {
  const rows: T[][] = [];
  for (let i = 0; i < items.length; i += size) rows.push(items.slice(i, i + size));
  return rows;
};
