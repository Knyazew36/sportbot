import { useState } from 'react';
import { View } from 'react-native';
import { router, type Href } from 'expo-router';
import { Plus } from 'lucide-react-native';

import { type Workout } from '@sportbot/api/entities/workout';
import { useQueuedWorkout } from '@/shared/local/entities/workout';
import { supersetLabels } from '@sportbot/api/lib/superset';
import { ROUTES } from '@/shared/config/routes';
import { formatDate } from '@/shared/lib/format';
import { Screen } from '@/shared/ui/kit/Screen';
import { SoftLink } from '@/shared/ui/kit/SoftButton';
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar';
import { Text } from '@/shared/ui/kit/Typography';
import { type EditingSet, EditSetSheet } from '@/widgets/workout/EditSetSheet';
import { SetList } from '@/widgets/workout/SetList';

import { AddSetForm } from './AddSetForm';
import { EditItemSection } from './EditItemSection';
import { RemoveItemButton } from './RemoveItemButton';

// Исправление прошедшей тренировки из статистики: вес, повторы, лишние и забытые подходы.
// Графики и нагрузка по мышцам пересчитываются сами — бэк считает их по подходам
export const WorkoutEditView = ({ saved }: { saved: Workout }) => {
  // Правки уходят через офлайн-очередь: список показывает их сразу, не дожидаясь сервера
  const { workout } = useQueuedWorkout(saved);
  const [editing, setEditing] = useState<EditingSet | null>(null);
  const labels = supersetLabels(workout.exercises);

  return (
    <Screen
      fullscreen
      header={
        <SoftTopBar
          onBack={() => router.back()}
          title={workout.complexName ?? 'Тренировка'}
          subtitle={`исправление, ${formatDate(workout.date, 'd MMMM yyyy')}`}
        />
      }
      className="gap-6 pt-4 pb-10"
    >
      <Text size="sm" tone="muted" className="px-inset">
        Нажми на карандаш, чтобы исправить или удалить подход, на корзину — чтобы убрать упражнение. Забытый подход
        допиши под списком, забытое упражнение — в самом низу.
      </Text>
      {workout.exercises.map((item, i, all) => (
        <EditItemSection
          key={item.id}
          title={item.name}
          aside={item.superset !== null ? `суперсет ${labels[i]}` : undefined}
          // Последнее не убрать: пустая тренировка — это удаление тренировки целиком
          action={all.length > 1 ? <RemoveItemButton item={item} /> : undefined}
        >
          <SetList item={item} onEdit={setEditing} live={false} />
          <AddSetForm item={item} />
        </EditItemSection>
      ))}
      <View className="px-gutter">
        <SoftLink
          // Роут новый: typed routes узнают о нём при следующем запуске Metro
          to={{ pathname: ROUTES.WORKOUT_EDIT_ADD, params: { workoutId: String(workout.id) } } as never as Href}
          variant="tonal"
          size="lg"
          icon={Plus}
        >
          Добавить упражнение
        </SoftLink>
      </View>
      <EditSetSheet editing={editing} onClose={() => setEditing(null)} />
    </Screen>
  );
};
