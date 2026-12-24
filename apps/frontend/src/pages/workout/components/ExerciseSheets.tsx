import { historyUnit, type WorkoutItem } from '@sportbot/api/entities/workout'
import { ExerciseHistorySheet } from '@/widgets/exercise-history/ExerciseHistorySheet'
import { ExerciseSheet } from '@/widgets/exercise-sheet/ExerciseSheet'

import type { ExerciseSheets as Sheets } from '../model/use-exercise-sheets'

type ExerciseSheetsProps = {
  item: WorkoutItem
  sheets: Sheets
}

// Справка об упражнении поверх экрана: техника с фото и история по тренировкам
export const ExerciseSheets = ({ item, sheets }: ExerciseSheetsProps) => {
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
    </>
  )
}
