import { nextTimeChanges } from '@sportbot/api/entities/workout';
import { ArrowRight } from 'lucide-react-native';
import { View } from 'react-native';

import { useWorkout } from '@/shared/local/entities/workout';
import { Icon } from '@/shared/ui/kit/Icon';
import { List, ListRow } from '@/shared/ui/kit/ListRow';
import { ScreenSection } from '@/shared/ui/kit/ScreenSection';
import { Eyebrow, Poster, Text } from '@/shared/ui/kit/Typography';

// «В следующий раз»: где по сегодняшним подходам и ответам о запасе меняется вес.
// Блок замыкает петлю: человек ответил «мог ещё» — и сразу видит, что из этого вышло.
// Нет изменений веса — блока нет: «тот же вес, повтор сверху» не новость
export const SummaryNext = ({ workoutId }: { workoutId: number }) => {
  const { data: workout } = useWorkout(workoutId);
  const changes = workout ? nextTimeChanges(workout.exercises) : [];
  if (!changes.length) return null;

  return (
    <ScreenSection title="В следующий раз" aside={changes.length}>
      <List>
        {changes.map((change) => (
          <ListRow key={change.id} title={change.name}>
            <Eyebrow tone={change.kind === 'drop-weight' ? 'muted' : 'primary'} className="mt-1">
              {change.action}
            </Eyebrow>
            <View className="mt-1 flex-row flex-wrap items-center gap-x-2">
              <Poster size="xs" className="text-foreground/50 tabular-nums">
                {change.from}
              </Poster>
              <Icon as={ArrowRight} className="text-foreground/50 size-3.5" strokeWidth={2.5} />
              <Poster size="xs" className="tabular-nums">
                {change.to}
              </Poster>
            </View>
          </ListRow>
        ))}
      </List>
      <Text size="xs" tone="muted" className="mt-2">
        Посчитано по сегодняшним подходам и ответам о запасе. На тренировке цель будет на экране упражнения.
      </Text>
    </ScreenSection>
  );
};
