import type { ReactNode } from 'react';
import { router, type Href } from 'expo-router';
import { pluralize } from '@front-cmdt/utils/pluralize';

import { complexLetter, type ProgramComplex } from '@sportbot/api/entities/program';

import { EXERCISE_FORMS, SET_FORMS } from '@/shared/lib/plural-forms';
import { Text, Title } from '@/shared/ui/kit/Typography';

import { SortRow } from './SortRow';

// Сколько упражнений показать в строке: больше — строка распухает, меньше — не видно, что это тренировка
const PREVIEW = 3;

type ProgramComplexRowProps = {
  complex: ProgramComplex;
  index: number;
  /** Экран комплекса */
  to: string;
  /** Обёртка ручки от Sortable */
  handle: (child: ReactNode) => ReactNode;
};

// Тренировка в очереди программы — порт widgets/program-editor/ProgramComplexRow.tsx: ручка для перетаскивания
// и переход на её экран. Первые упражнения видны прямо в строке — понятно, что это целое занятие, а не папка
export const ProgramComplexRow = ({ complex, index, to, handle }: ProgramComplexRowProps) => {
  const names = complex.exercises.slice(0, PREVIEW).map((e) => e.name);
  const more = complex.exercises.length - names.length;
  const sets = complex.exercises.reduce((sum, e) => sum + e.sets, 0);

  return (
    <SortRow
      handle={handle}
      handleLabel={`Перетащить тренировку «${complex.name}»`}
      accessibilityRole="link"
      onPress={() => router.push(to as Href)}
      title={complex.name}
      lead={
        <Title size="xl" className="min-w-6 text-sb-blue">
          {complexLetter(index)}
        </Title>
      }
    >
      {complex.isNext && (
        <Text size="xs" className="font-sans-bold text-sb-blue">
          следующая
        </Text>
      )}
      {names.length > 0 ? (
        <>
          <Text size="sm" numberOfLines={2} className="text-sb-ink/70">
            {names.join(', ')}
            {more > 0 && `, ещё ${more}`}
          </Text>
          <Text size="xs" className="text-sb-ink">
            {pluralize(complex.exercises.length, EXERCISE_FORMS)}, {pluralize(sets, SET_FORMS)}
          </Text>
        </>
      ) : (
        <Text size="xs" className="text-sb-ink">
          пусто — добавь упражнения
        </Text>
      )}
    </SortRow>
  );
};
