import { useLocalSearchParams } from 'expo-router';

import { useWorkoutSummary } from '@/shared/local/entities/workout';
import { SoftQueryScreen } from '@/shared/ui/kit/SoftQueryScreen';

import { SummaryView } from './components/SummaryView';

const SummaryPage = () => {
  const { workoutId } = useLocalSearchParams<{ workoutId: string }>();
  const summary = useWorkoutSummary(Number(workoutId));
  return <SoftQueryScreen query={summary}>{(data) => <SummaryView summary={data} />}</SoftQueryScreen>;
};

export default SummaryPage;
