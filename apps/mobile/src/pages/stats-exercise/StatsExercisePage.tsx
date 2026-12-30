import { useState } from 'react';
import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';

import { PROGRESS_UNIT, setText } from '@sportbot/api/entities/stats';
import { useProgress } from '@/shared/local/entities/stats';
import { durationText } from '@sportbot/api/lib/measure';

import { formatDate } from '@/shared/lib/format';
import { Screen } from '@/shared/ui/kit/Screen';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftQueryState } from '@/shared/ui/kit/SoftQueryState';
import { SoftSection } from '@/shared/ui/kit/SoftSection';
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar';
import { Tile } from '@/shared/ui/kit/Tile';
import { Text } from '@/shared/ui/kit/Typography';
import { ExerciseSheet } from '@/widgets/exercise-sheet/ExerciseSheet';
import { statsHome } from '@/widgets/stats/links';
import { PeriodBar } from '@/widgets/stats/PeriodBar';
import { periodDays, PERIOD_TEXT, usePeriod } from '@/widgets/stats/periods';
import { SoftStepChart } from '@/widgets/stats/SoftStepChart';

import { E1rmCard } from './components/E1rmCard';
import { E1rmSheet } from './components/E1rmSheet';
import { ProgressHeadline } from './components/ProgressHeadline';
import { RelativeStrength } from './components/RelativeStrength';
import { SessionsSection } from './components/SessionsSection';
import { chartDays } from './model/progress';

const StatsExercisePage = () => {
  const params = useLocalSearchParams<{ exerciseId: string; userId?: string }>();
  const exerciseId = Number(params.exerciseId);
  const userId = Number(params.userId) || undefined;
  const [period] = usePeriod();
  const progress = useProgress(exerciseId, periodDays(period), userId);
  const [e1rmOpen, setE1rmOpen] = useState(false);
  const [techniqueOpen, setTechniqueOpen] = useState(false);

  return (
    <Screen
      refreshable
      header={
        <SoftTopBar
          onBack={() => router.dismissTo(statsHome(userId, period))}
          title={progress.data?.name ?? 'Упражнение'}
          subtitle="прогресс"
        />
      }
      className="gap-6 pt-4 pb-10"
    >
      <PeriodBar />
      <SoftQueryState
        query={progress}
        isEmpty={(data) => !data.summary}
        empty={{
          title: 'Пока нечего показать',
          description: 'Прогресс появится после тренировки с записанными подходами.',
        }}
      >
        {(data) => {
          const unit = PROGRESS_UNIT[data.unit].short;
          const e1rm = data.e1rm?.best ?? data.e1rm?.current;
          const e1rmPoints = data.e1rm?.points ?? [];
          const days = chartDays(data.points, data.supersetPoints);
          const chartValue = (point: (typeof data.points)[number]) => ({
            value: point.value,
            // Вес без повторов ни о чём не говорит; у остальных единиц значение и есть результат
            ...(data.unit === 'kg' && {
              valueText: setText(point, data.unit, data.weightMode),
              mark: `×${point.reps}`,
            }),
          });
          const e1rmTrend = e1rmPoints.length > 1 ? e1rmPoints.at(-1)!.value - e1rmPoints[0]!.value : null;

          return (
            <>
              <ProgressHeadline
                summary={data.summary!}
                points={data.points}
                supersetOnly={!data.points.length && !!data.supersetPoints?.length}
                periodText={PERIOD_TEXT[period]}
              />
              {e1rm && (
                <View className="px-gutter">
                  <E1rmCard
                    e1rm={e1rm}
                    label={data.e1rm?.best ? `лучший ${PERIOD_TEXT[period]}` : 'по последней тренировке'}
                    trend={e1rmTrend}
                    periodText={PERIOD_TEXT[period]}
                    onOpen={() => setE1rmOpen(true)}
                  />
                  {!userId && <RelativeStrength e1rm={e1rm.value} />}
                </View>
              )}
              <SoftSection title="График" aside={PROGRESS_UNIT[data.unit].aside}>
                <Tile>
                {days.length > 1 ? (
                  <SoftStepChart
                    data={days.map((day) => ({
                      label: formatDate(day.date, 'd MMM'),
                      title: formatDate(day.date, 'd MMMM'),
                      ...(day.main ? chartValue(day.main) : { value: null }),
                      alt: day.superset && chartValue(day.superset),
                    }))}
                    unit={data.unit === 'sec' ? '' : unit}
                    format={data.unit === 'sec' ? durationText : undefined}
                    className="-mx-2"
                  />
                ) : (
                  <Text size="sm" className="text-sb-ink/55">
                    За этот период тренировок мало для графика.
                  </Text>
                )}
                </Tile>
              </SoftSection>
              <SessionsSection exerciseId={exerciseId} unit={data.unit} weightMode={data.weightMode} userId={userId} />
              <View className="px-gutter">
                <SoftButton variant="tonal" size="lg" onPress={() => setTechniqueOpen(true)}>
                  Техника выполнения
                </SoftButton>
              </View>
              <ExerciseSheet
                exercise={techniqueOpen ? { id: exerciseId, name: data.name } : null}
                onOpenChange={setTechniqueOpen}
              />
              {data.e1rm && (
                <E1rmSheet
                  open={e1rmOpen}
                  onOpenChange={setE1rmOpen}
                  e1rm={data.e1rm}
                  periodText={PERIOD_TEXT[period]}
                />
              )}
            </>
          );
        }}
      </SoftQueryState>
    </Screen>
  );
};

export default StatsExercisePage;
