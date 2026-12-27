import { View } from 'react-native';
import { router, type Href } from 'expo-router';
import { Trash2 } from 'lucide-react-native';

import { useDeleteWorkout } from '@/shared/local/entities/workout';

import { ShareWorkoutButton } from '@/features/share-workout/ShareWorkoutButton';
import { ConfirmAction } from '@/shared/ui/kit/ConfirmAction';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftStickyFooter } from '@/shared/ui/kit/SoftStickyFooter';

type WorkoutStatsFooterProps = {
  workoutId: number;
  back: Href;
};

export const WorkoutStatsFooter = ({ workoutId, back }: WorkoutStatsFooterProps) => {
  const remove = useDeleteWorkout();

  return (
    <SoftStickyFooter className="flex-row">
      {/* У гостя «Поделиться» нет — пустая обёртка оставляет «Удалить» у правого края */}
      <View className="flex-1">
        <ShareWorkoutButton workoutId={workoutId} />
      </View>
      <ConfirmAction
        trigger={<SoftButton variant="danger" size="lg" icon={Trash2} accessibilityLabel="Удалить тренировку" />}
        title="Удалить тренировку?"
        description="Подходы пропадут из статистики, а день в календаре станет пропуском."
        confirmLabel="Удалить"
        onConfirm={() => remove.mutateAsync(workoutId).then(() => router.dismissTo(back))}
      >
        {null}
      </ConfirmAction>
    </SoftStickyFooter>
  );
};
