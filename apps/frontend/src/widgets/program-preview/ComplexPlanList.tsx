import { planText, type ProgramComplex } from '@sportbot/api/entities/program'
import { ExerciseClusters } from '@/shared/ui/kit/ExerciseClusters'
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup'
import { Text, Title } from '@/shared/ui/kit/Typography'

// План тренировки: упражнения с подходами, суперсеты своей группой, кардио в конце
type ComplexPlanListProps = {
  complex: ProgramComplex
  /** Номера строк слева: «01», «A1» у суперсета */
  numbered?: boolean
  /** Есть — строка упражнения открывает его карточку */
  onSelect?: (exercise: { id: number; name: string; itemId: number }) => void
  /** Разминка перед первым упражнением, минут */
  warmup?: number | null
}

const Value = ({ children }: { children: string }) => (
  <Text
    as='span'
    size='sm'
    className='text-sb-ink font-semibold whitespace-nowrap'
  >
    {children}
  </Text>
)

const Mark = ({ children }: { children: string }) => (
  <Title
    as='span'
    size='sm'
    tone='primary'
  >
    {children}
  </Title>
)

export const ComplexPlanList = ({ complex, numbered, onSelect, warmup }: ComplexPlanListProps) => (
  <RowGroup>
    {warmup ? (
      <Row
        lead={numbered ? <Mark>00</Mark> : undefined}
        title='Разминка'
        trail={<Value>{`${warmup} мин`}</Value>}
      />
    ) : null}
    <ExerciseClusters items={complex.exercises}>
      {(e, i, label) => (
        <Row
          key={e.id}
          lead={numbered ? <Mark>{label ?? `${i + 1}`.padStart(2, '0')}</Mark> : undefined}
          title={e.name}
          meta={e.muscles || undefined}
          onClick={onSelect && (() => onSelect({ id: e.exerciseId, name: e.name, itemId: e.id }))}
          trail={<Value>{planText(e.sets, e.repsMin, e.repsMax, e.measure)}</Value>}
        />
      )}
    </ExerciseClusters>
    {complex.cardioName && (
      <Row
        lead={numbered ? <Mark>+</Mark> : undefined}
        title={complex.cardioName}
        meta='кардио'
        trail={complex.cardioMinutes ? <Value>{`${complex.cardioMinutes} мин`}</Value> : undefined}
      />
    )}
  </RowGroup>
)
