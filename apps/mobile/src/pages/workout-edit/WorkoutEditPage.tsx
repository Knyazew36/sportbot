import { router, useLocalSearchParams } from 'expo-router';

import { useWorkout } from '@/shared/local/entities/workout';
import { SoftQueryScreen } from '@/shared/ui/kit/SoftQueryScreen';
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar';

import { WorkoutEditView } from './components/WorkoutEditView';

const WorkoutEditPage = () => {
  const { workoutId } = useLocalSearchParams<{ workoutId: string }>();
  const workout = useWorkout(Number(workoutId));
  return (
    <SoftQueryScreen
      header={<SoftTopBar onBack={() => router.back()} title="Тренировка" />}
      query={workout} fullscreen>
      {(data) => <WorkoutEditView saved={data} />}
    </SoftQueryScreen>
  );
};

export default WorkoutEditPage;
