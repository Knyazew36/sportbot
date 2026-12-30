import { router, useLocalSearchParams } from 'expo-router';
import { pluralize } from '@front-cmdt/utils/pluralize';

import { useStatsDay } from '@/shared/local/entities/stats';

import { routeHref, ROUTES } from '@/shared/config/routes';
import { formatDate } from '@/shared/lib/format';
import { EXERCISE_FORMS } from '@/shared/lib/plural-forms';
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup';
import { Screen } from '@/shared/ui/kit/Screen';
import { SoftQueryState } from '@/shared/ui/kit/SoftQueryState';
import { SoftSection } from '@/shared/ui/kit/SoftSection';
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar';

const StatsDayPage = () => {
  const { date } = useLocalSearchParams<{ date: string }>();
  const month = date.slice(0, 7);
  const day = useStatsDay(date);

  return (
    <Screen
      refreshable
      header={
        <SoftTopBar
          onBack={() => router.dismissTo(routeHref(ROUTES.STATS, { tab: 'attendance', month }))}
          title={formatDate(date, 'd MMMM')}
          subtitle={formatDate(date, 'EEEE')}
        />
      }
      className="gap-6 pt-4 pb-10"
    >
      <SoftQueryState
        query={day}
        isEmpty={(data) => !data.workouts.length}
        empty={{ title: 'Тренировок нет', description: 'В этот день тренировок не было.' }}
      >
        {(data) => (
          <SoftSection title="Тренировки" aside={data.workouts.length}>
            <RowGroup>
              {data.workouts.map((workout) => (
                <Row
                  key={workout.id}
                  onPress={() => router.push(routeHref(ROUTES.STATS_WORKOUT, { workoutId: workout.id, day: date }))}
                  title={workout.complexName}
                  meta={[
                    formatDate(workout.startedAt, 'HH:mm'),
                    pluralize(workout.exercises.length, EXERCISE_FORMS),
                    workout.unplanned && 'внеплановая',
                  ]
                    .filter(Boolean)
                    .join(', ')}
                />
              ))}
            </RowGroup>
          </SoftSection>
        )}
      </SoftQueryState>
    </Screen>
  );
};

export default StatsDayPage;
