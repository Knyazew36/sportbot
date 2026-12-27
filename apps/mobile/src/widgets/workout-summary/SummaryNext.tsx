import { nextTimeChanges } from '@sportbot/api/entities/workout';
import { ArrowRight } from 'lucide-react-native';
import { View } from 'react-native';

import { useWorkout } from '@/shared/local/entities/workout';
import { Icon } from '@/shared/ui/kit/Icon';
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup';
import { SoftSection } from '@/shared/ui/kit/SoftSection';
import { Poster, Text } from '@/shared/ui/kit/Typography';

// «В следующий раз»: где по сегодняшним подходам и ответам о запасе меняется вес.
// Блок замыкает петлю: человек ответил «мог ещё» — и сразу видит, что из этого вышло.
// Нет изменений веса — блока нет: «тот же вес, повтор сверху» не новость
export const SummaryNext = ({ workoutId }: { workoutId: number }) => {
  const { data: workout } = useWorkout(workoutId);
  const changes = workout ? nextTimeChanges(workout.exercises) : [];
  if (!changes.length) return null;

  return (
    <SoftSection
      title="В следующий раз"
      aside={changes.length}
      note="Посчитано по сегодняшним подходам и ответам о запасе. На тренировке цель будет на экране упражнения."
    >
      <RowGroup>
        {changes.map((change) => (
          <Row
            key={change.id}
            title={change.name}
            meta={
              <View className="gap-1">
                <Text size="xs" medium className={change.kind === 'drop-weight' ? 'text-sb-ink/55' : 'text-sb-blue'}>
                  {change.action}
                </Text>
                <View className="flex-row flex-wrap items-center gap-x-2">
                  <Poster size="xs" numeric className="text-sb-ink/55 normal-case">
                    {change.from}
                  </Poster>
                  <Icon as={ArrowRight} className="text-sb-ink/55 size-3.5" strokeWidth={2.5} />
                  <Poster size="xs" numeric className="normal-case">
                    {change.to}
                  </Poster>
                </View>
              </View>
            }
          />
        ))}
      </RowGroup>
    </SoftSection>
  );
};
