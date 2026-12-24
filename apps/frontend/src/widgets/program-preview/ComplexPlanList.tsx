import { planText, type ProgramComplex } from '@sportbot/api/entities/program'
import { cn } from '@/shared/lib/utils'
import { ExerciseBlocks } from '@/shared/ui/kit/ExerciseBlocks'
import { List, ListRow } from '@/shared/ui/kit/ListRow'
import { Poster } from '@/shared/ui/kit/Typography'

// План тренировки в шторках: упражнения с подходами, суперсеты в рамке, кардио в конце
type ComplexPlanListProps = {
  complex: ProgramComplex
  /** Номера строк слева: «01», «A1» у суперсета */
  numbered?: boolean
  /** Есть — строка упражнения открывает его карточку */
  onSelect?: (exercise: { id: number; name: string }) => void
}

export const ComplexPlanList = ({ complex, numbered, onSelect }: ComplexPlanListProps) => (
  <List>
    <ExerciseBlocks items={complex.exercises}>
      {(e, i, label) => (
        <ListRow
          key={e.id}
          lead={numbered ? (label ?? String(i + 1).padStart(2, '0')) : undefined}
          // В суперсете строка внутри рамки: на всю ширину экрана подсветка её перекрыла бы
          className={
            onSelect && cn('hover:bg-accent/60 relative transition-colors', !label && '-mx-gutter px-gutter')
          }
          title={
            onSelect ? (
              // Вся строка открывает карточку: кнопка растянута на строку
              <button
                type='button'
                className='text-left after:absolute after:inset-0'
                onClick={() => onSelect({ id: e.exerciseId, name: e.name })}
              >
                {e.name}
              </button>
            ) : (
              e.name
            )
          }
          meta={e.muscles}
          trail={
            <Poster
              as='span'
              size={numbered ? 'md' : 'xs'}
              className='whitespace-nowrap'
            >
              {planText(e.sets, e.repsMin, e.repsMax, e.measure)}
            </Poster>
          }
        />
      )}
    </ExerciseBlocks>
    {complex.cardioName && (
      <ListRow
        lead={numbered ? '+' : undefined}
        title={complex.cardioName}
        meta='кардио'
        trail={
          complex.cardioMinutes ? (
            <Poster
              as='span'
              size={numbered ? 'md' : 'xs'}
              className='whitespace-nowrap'
            >
              {complex.cardioMinutes} мин
            </Poster>
          ) : undefined
        }
      />
    )}
  </List>
)
