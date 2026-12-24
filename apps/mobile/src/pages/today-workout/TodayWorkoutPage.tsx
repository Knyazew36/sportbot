import { router, useLocalSearchParams } from 'expo-router';

import { useActiveProgram } from '@/shared/local/entities/program';

import { QueryScreen } from '@/shared/ui/kit/QueryScreen';
import { Screen } from '@/shared/ui/kit/Screen';
import { TopBar } from '@/shared/ui/kit/ScreenHeader';
import { Text } from '@/shared/ui/kit/Typography';

import { WorkoutPlan } from './components/WorkoutPlan';

// Список упражнений ближайшей тренировки — порт pages/today-workout, без старта
const TodayWorkoutPage = () => {
  const complexId = Number(useLocalSearchParams<{ complexId: string }>().complexId);
  const program = useActiveProgram();

  return (
    <QueryScreen query={program} fullscreen>
      {(data) => {
        const complex = data.complexes.find((c) => c.id === complexId);
        return (
          <Screen
            fullscreen
            header={<TopBar back={() => router.back()} title={complex?.name ?? 'Тренировка'} />}
            className="px-gutter"
          >
            {!complex && <Text tone="muted">Тренировки нет в активной программе.</Text>}
            {complex && complex.exercises.length === 0 && !complex.cardioName && (
              <Text tone="muted">В тренировке пока нет упражнений.</Text>
            )}
            {complex && <WorkoutPlan complex={complex} />}
          </Screen>
        );
      }}
    </QueryScreen>
  );
};

export default TodayWorkoutPage;
