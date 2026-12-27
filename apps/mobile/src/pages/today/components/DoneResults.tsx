import { View } from 'react-native';

import { useWorkoutSummary } from '@/shared/local/entities/workout';

import { SoftSection } from '@/shared/ui/kit/SoftSection';
import { CooldownOffer } from '@/widgets/workout/CooldownOffer';
import { WorkoutRecords } from '@/widgets/workout-records/WorkoutRecords';

const RECORDS_ON_TODAY = 3;

// Заминка следующим шагом и рекорды. Загрузку и ошибку того же запроса показывает карточка дня
export const DoneResults = ({ workoutId }: { workoutId: number }) => {
  const summary = useWorkoutSummary(workoutId);
  const s = summary.data;
  if (!s) return null;

  return (
    <>
      {/* Сделанную заминку не предлагаем повторно — как и напоминание на итоге */}
      {s.timing?.cooldownSeconds == null && (
        <View className="px-gutter">
          <CooldownOffer workoutId={workoutId} />
        </View>
      )}
      {s.records.length > 0 && (
        <SoftSection title="Рекорды сегодня">
          <WorkoutRecords records={s.records} limit={RECORDS_ON_TODAY} />
        </SoftSection>
      )}
    </>
  );
};
