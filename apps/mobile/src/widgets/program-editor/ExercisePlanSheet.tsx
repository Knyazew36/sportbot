import { useState } from 'react';
import { Keyboard, View } from 'react-native';
import { router, type Href } from 'expo-router';
import { BookOpen, Link2, Trash2, Unlink2 } from 'lucide-react-native';

import { type ComplexExerciseValues, type ProgramExercise, withSupersetTarget } from '@sportbot/api/entities/program';

import { Sheet } from '@/shared/ui/kit/Sheet';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { ExerciseSheet } from '@/widgets/exercise-sheet/ExerciseSheet';

import { ExercisePlanForm } from './ExercisePlanForm';

type ExercisePlanSheetProps = {
  /** Открытое упражнение; null — шторка закрыта */
  exercise: ProgramExercise | null;
  onClose: () => void;
  onPlanChange: (id: number, plan: ComplexExerciseValues) => Promise<unknown>;
  onRemove: (id: number) => void;
  onUngroup: (id: number) => void;
  /** Экран подбора упражнений в этот комплекс: из него строится переход «Суперсет» */
  addExerciseTo: string;
};

// Упражнение комплекса: план и действия — порт widgets/program-editor/ExercisePlanSheet.tsx.
// Техника — шторкой поверх: вместе с полями она не влезает в экран, а клавиатура закрыла бы остаток
export const ExercisePlanSheet = ({
  exercise,
  onClose,
  onPlanChange,
  onRemove,
  onUngroup,
  addExerciseTo,
}: ExercisePlanSheetProps) => {
  const [viewing, setViewing] = useState(false);

  // План сохраняется по уходу фокуса, а закрытие шторки фокус не снимает — убираем клавиатуру сами
  const close = () => {
    Keyboard.dismiss();
    onClose();
  };

  return (
    <>
      <Sheet
        open={exercise !== null}
        onOpenChange={(open) => !open && close()}
        title={exercise?.name}
        description={exercise ? exercise.muscles || 'План упражнения' : undefined}
      >
        {exercise && (
          <View className="gap-4 pb-2">
            <ExercisePlanForm
              key={exercise.id}
              exercise={exercise}
              onPlanChange={(plan) => onPlanChange(exercise.id, plan)}
            />
            <SoftButton variant="tonal" icon={BookOpen} onPress={() => setViewing(true)}>
              Техника
            </SoftButton>
            <View className="flex-row gap-2">
              {exercise.superset === null ? (
                <SoftButton
                  icon={Link2}
                  className="min-w-0 flex-1"
                  accessibilityLabel={`Собрать суперсет с «${exercise.name}»`}
                  // Шторка рисуется поверх стека — закрываем её до перехода
                  onPress={() => {
                    close();
                    router.push(withSupersetTarget(addExerciseTo, { joinItemId: exercise.id }) as Href);
                  }}
                >
                  Суперсет
                </SoftButton>
              ) : (
                <SoftButton
                  icon={Unlink2}
                  className="min-w-0 flex-1"
                  onPress={() => {
                    onUngroup(exercise.id);
                    close();
                  }}
                >
                  Вынести
                </SoftButton>
              )}
              <SoftButton
                variant="danger"
                icon={Trash2}
                className="min-w-0 flex-1"
                accessibilityLabel={`Удалить «${exercise.name}» из тренировки`}
                onPress={() => {
                  onRemove(exercise.id);
                  close();
                }}
              >
                Удалить
              </SoftButton>
            </View>
          </View>
        )}
      </Sheet>
      <ExerciseSheet
        exercise={viewing && exercise ? { id: exercise.exerciseId, name: exercise.name } : null}
        onOpenChange={setViewing}
      />
    </>
  );
};
