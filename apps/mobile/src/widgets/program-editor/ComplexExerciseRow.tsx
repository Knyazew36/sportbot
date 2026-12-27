import type { ReactNode } from 'react';

import { planText, type ProgramExercise } from '@sportbot/api/entities/program';

import { Text } from '@/shared/ui/kit/Typography';

import { SortRow } from './SortRow';

type ComplexExerciseRowProps = {
  exercise: ProgramExercise;
  /** Обёртка ручки от Sortable */
  handle: (child: ReactNode) => ReactNode;
  /** «A1» у участника суперсета */
  label?: string;
  /** Шторка упражнения: план, техника, действия */
  onOpen: () => void;
  className?: string;
};

// Упражнение в редакторе комплекса: в строке план «3 × 8–12», правится он в шторке
export const ComplexExerciseRow = ({ exercise, handle, label, onOpen, className }: ComplexExerciseRowProps) => {
  const { sets, repsMin, repsMax, measure, targetWeight, weightMode } = exercise;
  const goal = targetWeight ? `, цель ${targetWeight} кг${weightMode === 'PAIR' ? ' на руку' : ''}` : '';
  const note = [exercise.muscles, exercise.draft ? 'не проверено' : ''].filter(Boolean).join(', ');

  return (
    <SortRow
      handle={handle}
      handleLabel={`Перетащить «${exercise.name}»`}
      onPress={onOpen}
      className={className}
      title={exercise.name}
      lead={
        label ? (
          <Text size="sm" className="font-sans-bold text-sb-blue">
            {label}
          </Text>
        ) : undefined
      }
    >
      <Text size="sm" className="font-sans-bold text-sb-ink tabular-nums">
        {planText(sets, repsMin, repsMax, measure)}
        {goal}
      </Text>
      {note ? (
        <Text size="xs" className="text-sb-ink/55">
          {note}
        </Text>
      ) : null}
    </SortRow>
  );
};
