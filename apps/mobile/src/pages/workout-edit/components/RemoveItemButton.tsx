import { Trash2 } from 'lucide-react-native';

import { type WorkoutItem } from '@sportbot/api/entities/workout';
import { useRemoveItem } from '@/shared/local/entities/workout';
import { ConfirmAction } from '@/shared/ui/kit/ConfirmAction';
import { SoftButton } from '@/shared/ui/kit/SoftButton';

// Лишнее упражнение в прошедшей тренировке: уходит вместе с подходами, графики пересчитаются
export const RemoveItemButton = ({ item }: { item: WorkoutItem }) => {
  const remove = useRemoveItem();
  return (
    <ConfirmAction
      trigger={
        <SoftButton
          variant="tonal"
          size="icon"
          className="size-12"
          icon={Trash2}
          accessibilityLabel={`Убрать «${item.name}» из тренировки`}
        />
      }
      title={`Убрать «${item.name}»?`}
      description={item.sets.length > 0 ? 'Подходы этого упражнения удалятся вместе с ним.' : undefined}
      confirmLabel="Убрать"
      onConfirm={() => remove.mutateAsync(item.id)}
    >
      {null}
    </ConfirmAction>
  );
};
