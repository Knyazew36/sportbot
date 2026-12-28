import { supersetLabels } from '@sportbot/api/entities/program';

import { ROUTES } from '@/shared/config/routes';
import { SoftLink } from '@/shared/ui/kit/SoftButton';
import { SoftTabs } from '@/shared/ui/kit/SoftTabs';

import { ExerciseSheet } from './ExerciseSheet';

type PlanExercise = { id: number; exerciseId: number; name: string; superset: number | null };

type PlanExerciseSheetProps = {
  /** Упражнения комплекса по порядку */
  exercises: PlanExercise[];
  /** id строки комплекса, а не упражнения справочника; null — шторка закрыта */
  openedId: number | null;
  onOpenedChange: (id: number | null) => void;
};

// Карточка упражнения из плана тренировки; суперсет — все участники в одной шторке
export const PlanExerciseSheet = ({ exercises, openedId, onOpenedChange }: PlanExerciseSheetProps) => {
  const opened = exercises.find((e) => e.id === openedId);
  const members = opened && opened.superset !== null ? exercises.filter((e) => e.superset === opened.superset) : [];

  return (
    <ExerciseSheet
      exercise={opened ? { id: opened.exerciseId, name: opened.name } : null}
      onOpenChange={(open) => !open && onOpenedChange(null)}
      top={
        members.length > 1 && (
          <SoftTabs
            stretch
            ariaLabel="Упражнения суперсета"
            options={supersetLabels(members).map((label, i) => ({ value: String(members[i]!.id), label: label! }))}
            value={String(openedId)}
            onValueChange={(id) => onOpenedChange(Number(id))}
          />
        )
      }
      action={
        opened && (
          <SoftLink
            to={{ pathname: ROUTES.EXERCISE, params: { exerciseId: String(opened.exerciseId) } }}
            onPress={() => onOpenedChange(null)}
            variant="tonal"
            size="lg"
          >
            Подробнее в справочнике
          </SoftLink>
        )
      }
    />
  );
};
