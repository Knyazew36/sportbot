import { View } from 'react-native';
import { router } from 'expo-router';
import { House } from 'lucide-react-native';

import { type WorkoutSummary } from '@sportbot/api/entities/workout';
import { ShareWorkoutButton } from '@/features/share-workout/ShareWorkoutButton';
import { ROUTES } from '@/shared/config/routes';
import { KeyButton } from '@/shared/ui/kit/KeyButton';
import { Screen } from '@/shared/ui/kit/Screen';
import { SoftSection } from '@/shared/ui/kit/SoftSection';
import { SoftStickyFooter } from '@/shared/ui/kit/SoftStickyFooter';
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar';
import { WorkoutRecords } from '@/widgets/workout-records/WorkoutRecords';
import { SummaryHealth } from '@/widgets/workout-summary/SummaryHealth';
import { SummaryMuscles } from '@/widgets/workout-summary/SummaryMuscles';
import { SummaryNext } from '@/widgets/workout-summary/SummaryNext';
import { SummaryTiming } from '@/widgets/workout-summary/SummaryTiming';
import { WorkoutProtocol } from '@/widgets/workout-summary/WorkoutProtocol';

import { CooldownNudge } from './CooldownNudge';
import { SummaryHero } from './SummaryHero';
import { SummaryStats } from './SummaryStats';

// Итог тренировки: время, серия, рекорды, объём, журнал; поделиться — в футере
export const SummaryView = ({ summary }: { summary: WorkoutSummary }) => {
  const counted = summary.status !== 'IN_PROGRESS';
  // Без замера времени (старые тренировки, простой режим) не знаем, была ли заминка — напоминаем
  const cooldownMissed = counted && summary.timing?.cooldownSeconds == null;
  const recordsCount = summary.records.length + (summary.tonnageRecord ? 1 : 0);

  return (
    <Screen
      header={<SoftTopBar title="Финиш" subtitle={summary.complexName} />}
      footer={
        // «Поделиться» — квадрат без подписи, «Домой» забирает всё остальное место
        <SoftStickyFooter className="flex-row items-center">
          {counted && <ShareWorkoutButton workoutId={summary.workoutId} iconOnly className="size-16 rounded-key" />}
          <View className="min-w-0 flex-1">
            <KeyButton tone="contrast" icon={House} onPress={() => router.replace(ROUTES.TODAY)}>
              Домой
            </KeyButton>
          </View>
        </SoftStickyFooter>
      }
      className="gap-6 pt-2"
    >
      <SummaryHero summary={summary} />

      {/* Рекорды — пик экрана, сразу за серией, а не после сухих цифр */}
      {recordsCount > 0 && (
        <SoftSection title="Рекорды" aside={recordsCount}>
          <WorkoutRecords
            records={summary.records}
            tonnageRecord={summary.tonnageRecord && { tonnage: summary.tonnage, previous: summary.tonnageRecord.previous }}
          />
        </SoftSection>
      )}

      <SummaryStats summary={summary} />

      {/* Сразу за цифрами: ответ на «и что дальше», пока тренировка свежа */}
      {counted && <SummaryNext workoutId={summary.workoutId} />}

      {/* Итог, пришедший из очереди со старого сервера, — без мышц */}
      {summary.muscles?.length > 0 && <SummaryMuscles muscles={summary.muscles} />}

      {/* Старые тренировки и простой режим без времени подходов — блока нет */}
      {summary.timing && <SummaryTiming timing={summary.timing} />}

      <SummaryHealth health={summary.health} />

      <WorkoutProtocol workoutId={summary.workoutId} />

      {/* Напоминание — последним: итог важнее, а вернуться к заминке можно и после него */}
      {cooldownMissed && <CooldownNudge workoutId={summary.workoutId} />}
    </Screen>
  );
};
