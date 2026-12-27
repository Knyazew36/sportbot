import { planText, type ProgramExercise } from '@sportbot/api/entities/program'
import { SortableRow } from '@/shared/ui/kit/SortableList'
import { Text } from '@/shared/ui/kit/Typography'

type ComplexExerciseRowProps = {
  exercise: ProgramExercise
  /** Ключ в перетаскивании: блока комплекса или участника суперсета */
  value: string | number
  /** «A1» у участника суперсета */
  label?: string
  /** Строку отпустили после перетаскивания — сохранить новый порядок */
  onDrop: () => void
  /** Шторка упражнения: план, техника, действия */
  onOpen: () => void
}

// Упражнение в редакторе комплекса: в строке план «3 × 8–12», правится он в шторке
export const ComplexExerciseRow = ({ exercise, value, label, onDrop, onOpen }: ComplexExerciseRowProps) => {
  const { sets, repsMin, repsMax, measure, targetWeight, weightMode } = exercise
  const goal = targetWeight ? `, цель ${targetWeight} кг${weightMode === 'PAIR' ? ' на руку' : ''}` : ''
  const note = [exercise.muscles, exercise.draft ? 'не проверено' : ''].filter(Boolean).join(', ')

  return (
    <SortableRow
      value={value}
      onDrop={onDrop}
      onClick={onOpen}
      handleLabel={`Перетащить «${exercise.name}»`}
      lead={
        label && (
          <Text
            as='span'
            size='sm'
            className='text-sb-blue font-semibold'
          >
            {label}
          </Text>
        )
      }
      title={exercise.name}
      meta={
        <span className='flex flex-col gap-0.5'>
          <Text
            as='span'
            size='sm'
            className='text-sb-ink font-semibold'
          >
            {planText(sets, repsMin, repsMax, measure)}
            {goal}
          </Text>
          {note && (
            <Text
              as='span'
              size='xs'
              className='text-sb-ink/55'
            >
              {note}
            </Text>
          )}
        </span>
      }
    />
  )
}
