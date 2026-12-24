import { useState } from 'react';

import type { ProgramComplex } from '@sportbot/api/entities/program';

import { ROUTES } from '@/shared/config/routes';
import { ButtonLink } from '@/shared/ui/kit/ButtonLink';
import { ExerciseSheet } from '@/widgets/exercise-sheet/ExerciseSheet';
import { ComplexPlanList } from '@/widgets/program-preview/ComplexPlanList';

// План тренировки; по упражнению — его карточка, не уходя с экрана
export const WorkoutPlan = ({ complex }: { complex: ProgramComplex }) => {
  const [opened, setOpened] = useState<{ id: number; name: string } | null>(null);

  return (
    <>
      <ComplexPlanList complex={complex} numbered onSelect={setOpened} />
      <ExerciseSheet
        exercise={opened}
        onOpenChange={(open) => !open && setOpened(null)}
        action={
          opened && (
            <ButtonLink
              href={{ pathname: ROUTES.EXERCISE, params: { exerciseId: String(opened.id) } }}
              variant="outline"
              size="lg"
              block
              onNavigate={() => setOpened(null)}
            >
              Подробнее в справочнике
            </ButtonLink>
          )
        }
      />
    </>
  );
};
