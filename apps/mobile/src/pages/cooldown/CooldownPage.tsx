import { router, useLocalSearchParams } from 'expo-router';

import { useCooldown } from '@/shared/local/entities/workout';
import { SoftQueryScreen } from '@/shared/ui/kit/SoftQueryScreen';
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar';

import { CooldownView } from './components/CooldownView';

const CooldownPage = () => {
  const { workoutId, start } = useLocalSearchParams<{ workoutId: string; start?: string }>();
  const cooldown = useCooldown(Number(workoutId));
  return (
    <SoftQueryScreen
      header={<SoftTopBar onBack={() => router.back()} title="Заминка" />}
      query={cooldown} fullscreen>
      {(data) => <CooldownView cooldown={data} start={start === '1'} />}
    </SoftQueryScreen>
  );
};

export default CooldownPage;
