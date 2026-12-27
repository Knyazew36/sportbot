import type { WorkoutItem } from '@sportbot/api/entities/workout'
import { Text } from '@/shared/ui/kit/Typography'
import type { EditingSet } from '@/widgets/workout/EditSetSheet'
import { SetList } from '@/widgets/workout/SetList'

import { useExerciseSheets } from '../model/use-exercise-sheets'
import { useExerciseView } from '../model/use-exercise-view'

import { BlockTitle } from './BlockTitle'
import { ExerciseNow } from './ExerciseNow'
import { ExerciseSheets } from './ExerciseSheets'
import { ExerciseTitle } from './ExerciseTitle'
import { ExerciseTools } from './ExerciseTools'

type ExerciseScreenProps = {
  item: WorkoutItem
  onEdit: (editing: EditingSet) => void
  /** Записать подход без таймера; нет — писать некуда */
  onAdd?: () => void
  /** Упражнение только смотрят: «следующего подхода» у него нет */
  viewing?: boolean
  /** Карточка в ленте суперсета: «A1 из 2», заголовок уровнем ниже и число мельче */
  label?: string
}

// Экран одного упражнения, сверху вниз по частоте взгляда: что за упражнение → что делать в подходе →
// действия → сделанное сегодня. Одна раскладка и для одиночного упражнения, и для карточки суперсета
export const ExerciseScreen = ({ item, onEdit, onAdd, viewing, label }: ExerciseScreenProps) => {
  const view = useExerciseView(item)
  const sheets = useExerciseSheets()
  const setsCount = `${item.sets.length} из ${item.plannedSets}`

  return (
    <>
      <ExerciseTitle
        item={item}
        view={view}
        label={label}
        as={label ? 'h2' : 'h1'}
        onTechnique={sheets.openTechnique}
      />
      <ExerciseNow
        item={item}
        view={view}
        viewing={viewing}
        compact={!!label}
        onHistory={sheets.openHistory}
        onWhy={sheets.openTarget}
      />
      <ExerciseTools
        item={item}
        online={view.online}
        onTechnique={sheets.openTechnique}
      />
      <SetList
        item={item}
        onEdit={onEdit}
        onAdd={onAdd}
        heading={
          <div className='px-2'>
            <BlockTitle
              title='Подходы'
              right={
                <Text
                  as='span'
                  size='sm'
                  tone='muted'
                  className='tabular-nums'
                >
                  {setsCount}
                </Text>
              }
            />
          </div>
        }
      />
      <ExerciseSheets
        item={item}
        sheets={sheets}
        target={view.target}
      />
    </>
  )
}
