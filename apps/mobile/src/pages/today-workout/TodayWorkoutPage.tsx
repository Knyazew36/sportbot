import { router, useLocalSearchParams } from 'expo-router';

import { useActiveProgram } from '@/shared/local/entities/program';

import { Screen } from '@/shared/ui/kit/Screen';
import { SoftQueryScreen } from '@/shared/ui/kit/SoftQueryScreen';
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar';
import { Text } from '@/shared/ui/kit/Typography';

import { WorkoutPlan } from './components/WorkoutPlan';

// Список упражнений ближайшей тренировки — порт pages/today-workout, без старта
const TodayWorkoutPage = () => {
  const complexId = Number(useLocalSearchParams<{ complexId: string }>().complexId);
  const program = useActiveProgram();

  return (
    <SoftQueryScreen query={program} fullscreen>
      {(data) => {
        const complex = data.complexes.find((c) => c.id === complexId);
        const empty = complex && complex.exercises.length === 0 && !complex.cardioName;
        return (
          <Screen
            fullscreen
            header={<SoftTopBar onBack={() => router.back()} title={complex?.name ?? 'Тренировка'} />}
            className="px-gutter gap-4 pt-4 pb-8"
          >
            {!complex && <Text className="px-2 text-sb-ink/55">Тренировки нет в активной программе.</Text>}
            {empty && <Text className="px-2 text-sb-ink/55">В тренировке пока нет упражнений.</Text>}
            {complex && !empty && <WorkoutPlan complex={complex} />}
          </Screen>
        );
      }}
    </SoftQueryScreen>
  );
};

export default TodayWorkoutPage;
