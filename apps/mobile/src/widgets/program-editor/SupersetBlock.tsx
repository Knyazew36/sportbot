import type { ReactNode } from 'react';
import { View } from 'react-native';
import type { Href } from 'expo-router';
import { Plus, Unlink2 } from 'lucide-react-native';

import { type ExerciseBlock, type ProgramExercise, supersetLetter } from '@sportbot/api/entities/program';

import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { Sortable } from '@/shared/ui/kit/Sortable';
import { Text } from '@/shared/ui/kit/Typography';

import { ComplexExerciseRow } from './ComplexExerciseRow';
import { Grip } from './SortRow';

type SupersetBlockProps = {
  block: ExerciseBlock<ProgramExercise> & { superset: number };
  /** Обёртка ручки блока от Sortable комплекса */
  handle: (child: ReactNode) => ReactNode;
  /** Новый порядок участников внутри суперсета */
  onReorder: (ids: number[]) => void;
  /** Шторка участника */
  onOpen: (id: number) => void;
  onUngroup: () => void;
  /** Подбор упражнений, которые встанут в этот суперсет */
  addTo: string;
};

// Суперсет в редакторе — порт widgets/program-editor/SupersetBlock.tsx: общий блок, участники строками внутри.
// Делаются по кругу, отдых после круга
export const SupersetBlock = ({ block, handle, onReorder, onOpen, onUngroup, addTo }: SupersetBlockProps) => {
  const letter = supersetLetter(block.superset);

  const reorder = (keys: React.Key[]) => {
    const ids = keys.map(Number);
    if (ids.some((id, i) => id !== block.items[i]?.id)) onReorder(ids);
  };

  return (
    <View className="bg-sb-sheet rounded-tile">
      <View className="min-h-16 flex-row items-center gap-2 pr-3">
        <View className="self-stretch">{handle(<Grip label={`Перетащить суперсет ${letter}`} />)}</View>
        <View className="min-w-0 flex-1 py-2">
          <Text size="lg" medium className="text-sb-ink">
            Суперсет {letter}
          </Text>
          <Text size="xs" className="text-sb-ink/55">
            по кругу, отдых после круга
          </Text>
        </View>
        <SoftButton
          size="icon-sm"
          icon={Unlink2}
          accessibilityLabel={`Разгруппировать суперсет ${letter}`}
          onPress={onUngroup}
        />
      </View>
      <View className="gap-2 px-2 pb-2">
        <Sortable
          gap={8}
          items={block.items}
          keyOf={(e) => e.id}
          onReorder={reorder}
          renderItem={(e, rowHandle, i) => (
            // Фон сплошной: тянутая строка не должна просвечивать соседями
            <ComplexExerciseRow
              exercise={e}
              handle={rowHandle}
              label={`${letter}${i + 1}`}
              onOpen={() => onOpen(e.id)}
              className="bg-sb-paper rounded-inner"
            />
          )}
        />
        <SoftButton
          to={addTo as Href}
          variant="tonal"
          size="sm"
          icon={Plus}
          accessibilityLabel={`Добавить упражнение в суперсет ${letter}`}
        >
          Добавить в суперсет
        </SoftButton>
      </View>
    </View>
  );
};
