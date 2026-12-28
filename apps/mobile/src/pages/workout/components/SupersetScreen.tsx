import { useEffect, useRef, useState } from 'react';
import { FlatList, useWindowDimensions, View } from 'react-native';
import { Flame } from 'lucide-react-native';

import { type SupersetRound, supersetLabels, type WorkoutItem } from '@sportbot/api/entities/workout';
import { CONTENT_MAX_WIDTH, GUTTER } from '@/shared/theme/tokens';
import { Icon } from '@/shared/ui/kit/Icon';
import { Rise } from '@/shared/ui/kit/Reveal';
import { Text, Title } from '@/shared/ui/kit/Typography';
import type { EditingSet } from '@/widgets/workout/EditSetSheet';

import { ExerciseScreen } from './ExerciseScreen';
import { RoundChain } from './RoundChain';

type SupersetScreenProps = {
  round: SupersetRound;
  onEdit: (editing: EditingSet) => void;
  /** Дописать забытый подход одному упражнению */
  onAddSet: (item: WorkoutItem) => void;
};

// Промежуток между карточками ленты
const GAP = 12;

// Экран суперсета: цепочка-пагинация и лента карточек участников. Свайп только смотрит —
// круг всегда начинается с первого упражнения, у которого остались подходы, и лента сама к нему едет
export const SupersetScreen = ({ round, onEdit, onAddSet }: SupersetScreenProps) => {
  const { width } = useWindowDimensions();
  const listRef = useRef<FlatList<WorkoutItem>>(null);
  const labels = supersetLabels(round.members);
  const startId = round.round[0]?.id;
  const startIndex = Math.max(0, round.members.findIndex((e) => e.id === startId));
  const [selected, setSelected] = useState(startIndex);
  // Начало круга сменилось — текущим звеном становится оно (правка состояния при рендере, а не в эффекте)
  const [shownStart, setShownStart] = useState(startId);
  if (startId !== shownStart) {
    setShownStart(startId);
    setSelected(startIndex);
  }
  // Карточка на 96% ширины колонки: уже — «Заменить» в ней переносится; край следующей виден — ясно, что листается
  const card = Math.round((Math.min(width, CONTENT_MAX_WIDTH) - GUTTER * 2) * 0.96);
  const step = card + GAP;

  const scrollTo = (index: number) => {
    listRef.current?.scrollToOffset({ offset: index * step, animated: true });
    setSelected(index);
  };

  // После круга и отдыха — к упражнению, с которого начнётся следующий круг
  useEffect(() => {
    listRef.current?.scrollToOffset({ offset: startIndex * step, animated: true });
  }, [startIndex, step]);

  return (
    <>
      <Rise className="gap-3">
        <View className="flex-row items-center justify-between gap-3">
          <View className="min-w-0 flex-1 flex-row items-center gap-2">
            <Icon as={Flame} className="text-primary size-7 shrink-0" />
            <Title size="2xl" className="text-sb-ink shrink">
              Суперсет {round.letter}
            </Title>
          </View>
          <Text size="sm" medium tone="primary">
            {round.done ? 'готово' : `круг ${round.number} из ${round.rounds}`}
          </Text>
        </View>
        <Text size="sm" tone="muted">
          По кругу без отдыха, отдых после круга
        </Text>
        <RoundChain
          links={round.members.map((e, i) => ({
            label: labels[i]!,
            charge: e.plannedSets ? Math.min(e.sets.length, e.plannedSets) / e.plannedSets : 0,
            state: i === selected ? 'current' : e.sets.length >= e.plannedSets ? 'done' : 'idle',
          }))}
          // Вибрацию на тап даёт сама цепочка
          onPick={scrollTo}
        />
      </Rise>
      {/* Лента во всю ширину экрана: отступ экрана снимаем и возвращаем внутрь ленты */}
      <FlatList
        ref={listRef}
        data={round.members}
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={step}
        decelerationRate="fast"
        disableIntervalMomentum
        style={{ marginHorizontal: -GUTTER }}
        contentContainerStyle={{ paddingHorizontal: GUTTER, gap: GAP }}
        getItemLayout={(_, index) => ({ length: step, offset: step * index, index })}
        onMomentumScrollEnd={(e) => setSelected(Math.round(e.nativeEvent.contentOffset.x / step))}
        keyExtractor={(e) => String(e.id)}
        renderItem={({ item: e, index: i }) => (
          <View style={{ width: card }} className="bg-sb-sheet rounded-tile gap-4 p-3">
            <ExerciseScreen
              item={e}
              label={`${labels[i]} из ${round.members.length}`}
              onEdit={onEdit}
              onAdd={() => onAddSet(e)}
            />
          </View>
        )}
      />
    </>
  );
};
