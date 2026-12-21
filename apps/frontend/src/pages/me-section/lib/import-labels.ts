import { pluralize } from '@front-cmdt/utils/pluralize'

import type { ProgramImportComplex, ProgramImportExercise, ProgramImportReport } from '@sportbot/api/entities/program'

export const EXERCISE_STATUS_LABEL: Record<ProgramImportExercise['status'], string> = {
  same: 'без изменений',
  changed: 'изменится',
  replaced: 'замена',
  added: 'добавится',
  removed: 'уйдёт',
}

export const COMPLEX_STATUS_LABEL: Record<ProgramImportComplex['status'], string> = {
  same: 'без изменений',
  changed: 'изменится',
  added: 'новая тренировка',
  removed: 'тренировка уйдёт',
}

const EXERCISES = ['упражнение', 'упражнения', 'упражнений'] as const

/** Итог одной строкой: «изменится 4 упражнения · добавится 1 · уйдёт 2» */
export const summaryText = ({ summary }: ProgramImportReport): string =>
  [
    summary.changed && `изменится ${pluralize(summary.changed, [...EXERCISES])}`,
    summary.added && `добавится ${summary.added}`,
    summary.removed && `уйдёт ${summary.removed}`,
  ]
    .filter(Boolean)
    .join(' · ')
