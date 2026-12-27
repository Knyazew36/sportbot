import { useState } from 'react';
import { View } from 'react-native';
import { ChevronDown, Flag } from 'lucide-react-native';

import type { WorkoutItem } from '@sportbot/api/entities/workout';
import { SoftButton } from '@/shared/ui/kit/SoftButton';

import { ElapsedInline } from './ElapsedInline';
import { ExerciseListSheet } from './ExerciseListSheet';
import { toLanes } from './lanes';

type WorkoutHeaderProps = {
  title: string;
  startedAt: string;
  items: WorkoutItem[];
  /** Что на экране */
  shownId: number;
  onPick: (id: number) => void;
  onFinish: () => void;
};

// Шапка в одну строку: где я и сколько осталось; список упражнений — в шторке по тапу
export const WorkoutHeader = ({ title, startedAt, items, shownId, onPick, onFinish }: WorkoutHeaderProps) => {
  const [open, setOpen] = useState(false);
  const lanes = toLanes(items, shownId);
  const index = lanes.findIndex((l) => l.shown);

  return (
    <View>
      <View className="flex-row items-center gap-3 px-gutter py-1.5">
        <SoftButton variant="tonal" iconRight={ChevronDown} accessibilityLabel="Все упражнения" onPress={() => setOpen(true)}>
          Делаю {index + 1} из {lanes.length}
        </SoftButton>
        <View className="min-w-0 flex-1 items-end">
          <ElapsedInline startedAt={startedAt} />
        </View>
        {/* Тихая кнопка: завершают раз за тренировку. Открывает окно «Завершить / Свернуть» */}
        <SoftButton
          variant="tonal"
          size="icon"
          className="size-12"
          icon={Flag}
          accessibilityLabel="Завершить тренировку"
          onPress={onFinish}
        />
      </View>
      <View className="flex-row gap-1 px-gutter pb-1" importantForAccessibility="no-hide-descendants">
        {lanes.map((l) => (
          <View key={l.key} className="bg-foreground/10 h-1.5 flex-1 overflow-hidden rounded-full">
            <View
              className={l.shown ? 'bg-foreground h-full rounded-full' : 'bg-primary h-full rounded-full'}
              style={{ width: `${l.shown ? 100 : Math.min(l.charge, 1) * 100}%` }}
            />
          </View>
        ))}
      </View>
      <ExerciseListSheet open={open} title={title} lanes={lanes} onClose={() => setOpen(false)} onPick={onPick} />
    </View>
  );
};
