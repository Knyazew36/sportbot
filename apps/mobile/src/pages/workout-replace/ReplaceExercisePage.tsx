import { router, useLocalSearchParams } from 'expo-router';

import { useCurrentWorkout } from '@/shared/local/entities/workout';
import { SoftQueryScreen } from '@/shared/ui/kit/SoftQueryScreen';
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar';

import { ReplaceView } from './components/ReplaceView';

const ReplaceExercisePage = () => {
  const { itemId } = useLocalSearchParams<{ itemId: string }>();
  const current = useCurrentWorkout();
  return (
    <SoftQueryScreen
      header={<SoftTopBar onBack={() => router.back()} title="Замена" />}
      query={current} fullscreen>
      {({ workout }) => <ReplaceView itemId={Number(itemId)} workout={workout} />}
    </SoftQueryScreen>
  );
};

export default ReplaceExercisePage;
