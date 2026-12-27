import { View } from 'react-native';
import { Check, Minus } from 'lucide-react-native';

import { doneOrder, lastText } from '@sportbot/api/entities/workout';

import { useWorkout } from '@/shared/local/entities/workout';
import { ExerciseClusters } from '@/shared/ui/kit/ExerciseClusters';
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup';
import { SoftQueryState } from '@/shared/ui/kit/SoftQueryState';
import { SoftSection } from '@/shared/ui/kit/SoftSection';
import { Text } from '@/shared/ui/kit/Typography';

// Журнал: что сделано по каждому упражнению — в итоге тренировки и на её странице из календаря
export const WorkoutProtocol = ({ workoutId }: { workoutId: number }) => {
  const workout = useWorkout(workoutId);

  return (
    <SoftSection title="Журнал">
      <SoftQueryState query={workout} rows={3} className="">
        {(w) => {
          const order = doneOrder(w.exercises);
          return (
            <View className="gap-2">
              {order.reordered && (
                <Text size="sm" className="px-2 text-sb-ink/55">
                  По порядку выполнения — он отличался от плана
                </Text>
              )}
              <RowGroup>
                <ExerciseClusters items={order.items}>
                  {(e) => (
                    <Row
                      key={e.id}
                      icon={e.done ? Check : Minus}
                      title={e.name}
                      meta={
                        lastText({ date: w.date, sets: e.sets }, e.measure, e.weightMode) ??
                        (e.done ? 'без записи подходов' : 'не делал')
                      }
                    />
                  )}
                </ExerciseClusters>
              </RowGroup>
            </View>
          );
        }}
      </SoftQueryState>
    </SoftSection>
  );
};
