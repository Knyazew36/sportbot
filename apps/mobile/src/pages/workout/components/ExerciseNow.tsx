import { View } from 'react-native';
import { ChevronRight } from 'lucide-react-native';

import type { WorkoutItem } from '@sportbot/api/entities/workout';
import { haptic } from '@/shared/lib/haptics';
import { Icon } from '@/shared/ui/kit/Icon';
import { Pressable } from '@/shared/ui/kit/Pressable';
import { Rise } from '@/shared/ui/kit/Reveal';
import { Tile } from '@/shared/ui/kit/Tile';
import { Text } from '@/shared/ui/kit/Typography';
import { cn } from '@/shared/lib/utils';
import { Num } from '@/widgets/workout/Num';

import type { ExerciseView } from '../model/use-exercise-view';

import { BlockTitle } from './BlockTitle';
import { setCaption } from './set-caption';
import { MAX_PIPS } from './set-pips';
import { SetPips } from './SetPips';

type ExerciseNowProps = {
  item: WorkoutItem;
  view: ExerciseView;
  /** Карточка суперсета уже: число мельче */
  compact?: boolean;
  onHistory: () => void;
  /** Тап по расчётной цели — «Почему такая цель» */
  onWhy: () => void;
};

// Главный блок экрана — что делать в следующем подходе. Единственный синий акцент и единственный счёт подходов:
// между подходами на экран смотрят секунду, и ответ должен быть один
export const ExerciseNow = ({ item, view, compact, onHistory, onWhy }: ExerciseNowProps) => {
  const { done, number, planDone } = view;
  const planned = item.plannedSets;
  const caption = planDone ? `план выполнен, ${done} из ${planned}` : setCaption(number, planned);

  return (
    <Rise className="gap-2">
      {/* В карточке суперсета блок тише: он уже внутри плитки */}
      <View className={cn('gap-3', compact ? 'bg-sb-ink/4 rounded-inner p-3' : 'bg-sb-sheet rounded-tile p-4')}>
        <BlockTitle
          title={caption}
          right={
            planned > 0 && planned <= MAX_PIPS ? (
              // Контур «на очереди» — пока план не выполнен
              <SetPips done={done} planned={planned} number={planDone ? 0 : number} />
            ) : null
          }
        />
        {/* План выполнен — показываем сделанное, а не «следующий подход» */}
        {planDone && view.today ? (
          <Num size={compact ? 'md' : 'lg'}>{view.today}</Num>
        ) : view.target ? (
          // Расчётная цель — кнопка: по ней видно, из чего она посчитана. Подчёркнутая причина — намёк на нажатие
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Цель ${view.now.text}: почему такая`}
            className="gap-2"
            onPress={() => {
              haptic.tap();
              onWhy();
            }}
          >
            <Num size={compact ? 'xl' : '3xl'} tone="primary" fit>
              {view.now.text}
            </Num>
            <Text size="sm" tone="muted" className="underline">
              {view.now.note}
            </Text>
          </Pressable>
        ) : (
          <View className="gap-2">
            <Num size={compact ? 'xl' : '3xl'} tone="primary" fit>
              {view.now.text}
            </Num>
            <Text size="sm" tone="muted">
              {view.now.note}
            </Text>
          </View>
        )}
      </View>
      {/* Упражнение раньше не делали — сравнивать не с чем, строки нет.
          Плитка — кнопка: по ней вся история упражнения, не уходя с тренировки */}
      {view.last ? (
        <Tile
          className="min-h-14 flex-row items-center justify-between gap-2"
          onPress={() => {
            haptic.tap();
            onHistory();
          }}
        >
          <View className="min-w-0 flex-1 gap-0.5">
            <Text size="xs" tone="muted">{`Прошлый раз, ${view.last.date}`}</Text>
            <Text size="sm" className="text-sb-ink tabular-nums">
              {view.last.text}
            </Text>
          </View>
          <Icon as={ChevronRight} className="text-sb-ink/35 size-5" />
        </Tile>
      ) : null}
    </Rise>
  );
};
