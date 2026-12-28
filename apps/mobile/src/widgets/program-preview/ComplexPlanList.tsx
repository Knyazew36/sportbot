import { planText, type ProgramComplex } from '@sportbot/api/entities/program';

import { ExerciseClusters } from '@/shared/ui/kit/ExerciseClusters';
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup';
import { Text, Title } from '@/shared/ui/kit/Typography';

type ComplexPlanListProps = {
  complex: Pick<ProgramComplex, 'exercises' | 'cardioName' | 'cardioMinutes'>;
  /** Разминка перед первым упражнением — нулевым номером; номера строк только вместе с ней */
  warmupMinutes?: number | null;
  /** Номера строк слева: «1», «A1» у суперсета */
  numbered?: boolean;
  /** Есть — строка упражнения открывает его карточку */
  onSelect?: (exercise: { id: number; name: string; itemId: number }) => void;
};

const Value = ({ children }: { children: string }) => (
  <Text size="sm" className="font-sans-bold text-sb-ink tabular-nums">
    {children}
  </Text>
);

const Mark = ({ children }: { children: string }) => (
  <Title size="sm" className="text-sb-blue tabular-nums">
    {children}
  </Title>
);

// План тренировки — порт widgets/program-preview/ComplexPlanList.tsx:
// упражнения с подходами, суперсеты своей группой, кардио в конце
export const ComplexPlanList = ({ complex, warmupMinutes, numbered, onSelect }: ComplexPlanListProps) => (
  <RowGroup>
    {warmupMinutes ? (
      <Row
        lead={numbered ? <Mark>0</Mark> : undefined}
        title="Разминка"
        trail={<Value>{`${warmupMinutes} мин`}</Value>}
      />
    ) : null}
    <ExerciseClusters items={complex.exercises}>
      {(e, i, label) => (
        <Row
          key={e.id}
          lead={numbered ? <Mark>{label ?? String(i + 1)}</Mark> : undefined}
          title={e.name}
          meta={e.muscles || undefined}
          onPress={onSelect ? () => onSelect({ id: e.exerciseId, name: e.name, itemId: e.id }) : undefined}
          trail={<Value>{planText(e.sets, e.repsMin, e.repsMax, e.measure)}</Value>}
        />
      )}
    </ExerciseClusters>
    {complex.cardioName ? (
      <Row
        lead={numbered ? <Mark>+</Mark> : undefined}
        title={complex.cardioName}
        meta="кардио"
        trail={complex.cardioMinutes ? <Value>{`${complex.cardioMinutes} мин`}</Value> : undefined}
      />
    ) : null}
  </RowGroup>
);
