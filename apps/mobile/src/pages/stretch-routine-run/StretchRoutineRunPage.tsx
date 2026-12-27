import { router, useLocalSearchParams } from 'expo-router';

import { useStretchRoutine } from '@/shared/local/entities/stretch-routine';
import { SoftQueryScreen } from '@/shared/ui/kit/SoftQueryScreen';
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar';

import { RunStep } from './components/RunStep';

const StretchRoutineRunPage = () => {
  const routine = useStretchRoutine(Number(useLocalSearchParams<{ routineId: string }>().routineId));
  return (
    <SoftQueryScreen
      header={<SoftTopBar onBack={() => router.back()} title="Растяжка" />}
      query={routine} fullscreen>
      {(data) => <RunStep routine={data} />}
    </SoftQueryScreen>
  );
};

export default StretchRoutineRunPage;
