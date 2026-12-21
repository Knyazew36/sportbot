import { isTimed, rangeText } from '@/catalog/measure';
import type { ExerciseMeasure } from '@/generated/prisma/client';

import type { ProgramFull } from './program.service';

/** Версия формата плана: блок с другой версией импорт не принимает. */
export const PLAN_SCHEMA = 'sportbot.plan/1';

/** Упражнение плана в файле: id строки комплекса; у новой строки его нет. */
export interface PlanDocExercise {
  id?: number;
  exerciseId?: number;
  name?: string;
  sets: number;
  repsMin: number;
  repsMax: number;
  superset?: number | null;
  targetWeight?: number | null;
  /** Только для чтения: у упражнения на время в repsMin/repsMax секунды */
  unit?: 'sec';
}

export interface PlanDocComplex {
  id?: number;
  name: string;
  warmupMinutes?: number | null;
  exercises: PlanDocExercise[];
}

/** Редактируемый блок файла экспорта: план активной программы. */
export interface PlanDoc {
  schema: string;
  programId: number;
  /** contentUpdatedAt программы на момент выгрузки: по нему видно, что её правили после */
  base: string;
  name: string;
  complexes: PlanDocComplex[];
}

export const weightNumber = (
  weight: { toString(): string } | null,
): number | null => (weight === null ? null : Number(weight));

export const toPlanDoc = (program: ProgramFull): PlanDoc => ({
  schema: PLAN_SCHEMA,
  programId: program.id,
  base: program.contentUpdatedAt.toISOString(),
  name: program.name,
  complexes: program.complexes.map((complex) => ({
    id: complex.id,
    name: complex.name,
    warmupMinutes: complex.warmupMinutes,
    exercises: complex.exercises.map((item) => ({
      id: item.id,
      exerciseId: item.exerciseId,
      name: item.exercise.name,
      sets: item.sets,
      repsMin: item.repsMin,
      repsMax: item.repsMax,
      superset: item.superset,
      targetWeight: weightNumber(item.targetWeight),
      ...(isTimed(item.exercise.measure) ? { unit: 'sec' as const } : {}),
    })),
  })),
});

/** Строка плана для человека: «3 × 8–12 · 80 кг». */
export const planLine = (
  measure: ExerciseMeasure,
  plan: {
    sets: number;
    repsMin: number;
    repsMax: number;
    targetWeight: number | null;
  },
): string =>
  `${plan.sets} × ${rangeText(measure, plan.repsMin, plan.repsMax)}` +
  (plan.targetWeight ? ` · ${plan.targetWeight} кг` : '');
