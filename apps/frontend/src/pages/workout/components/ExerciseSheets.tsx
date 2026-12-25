import { historyUnit, type WorkoutItem } from '@sportbot/api/entities/workout'
import type { NextTarget } from '@sportbot/api/lib/strength'
import { ExerciseHistorySheet } from '@/widgets/exercise-history/ExerciseHistorySheet'
import { ExerciseSheet } from '@/widgets/exercise-sheet/ExerciseSheet'

import type { ExerciseSheets as Sheets } from '../model/use-exercise-sheets'

import { TargetSheet } from './TargetSheet'

type ExerciseSheetsProps = {
  item: WorkoutItem
  sheets: Sheets
  /** Расчётная цель подхода — для «Почему такая цель» */
  target: NextTarget | null
}

// Справка об упражнении поверх экрана: техника с фото и история по тренировкам
export const ExerciseSheets = ({ item, sheets, target }: ExerciseSheetsProps) => {
  const exercise = { id: item.exerciseId, name: item.name }

  return (
    <>
      <ExerciseSheet
        exercise={sheets.technique ? exercise : null}
        onOpenChange={sheets.setTechnique}
      />
      <ExerciseHistorySheet
        exercise={sheets.history ? exercise : null}
        unit={historyUnit(item)}
        weightMode={item.weightMode}
        onOpenChange={sheets.setHistory}
      />
      {target && (
        <TargetSheet
          open={sheets.target}
          onOpenChange={sheets.setTarget}
          item={item}
          target={target}
        />
      )}
    </>
  )
}
