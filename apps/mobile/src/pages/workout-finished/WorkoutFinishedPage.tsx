import { useLocalSearchParams } from 'expo-router';

import { useCooldown } from '@/shared/local/entities/workout';
import { SoftQueryScreen } from '@/shared/ui/kit/SoftQueryScreen';

import { OfferView } from './components/OfferView';

const WorkoutFinishedPage = () => {
  const { workoutId } = useLocalSearchParams<{ workoutId: string }>();
  const cooldown = useCooldown(Number(workoutId));
  return (
    <SoftQueryScreen query={cooldown} fullscreen>
      {(data) => <OfferView cooldown={data} />}
    </SoftQueryScreen>
  );
};

export default WorkoutFinishedPage;
