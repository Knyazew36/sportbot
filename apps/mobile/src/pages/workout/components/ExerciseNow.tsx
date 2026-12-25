import { View } from 'react-native';
import { ChevronRight } from 'lucide-react-native';

import type { WorkoutItem } from '@sportbot/api/entities/workout';
import { haptic } from '@/shared/lib/haptics';
import { Icon } from '@/shared/ui/kit/Icon';
import { Pressable } from '@/shared/ui/kit/Pressable';
import { Rise } from '@/shared/ui/kit/Reveal';
import { Eyebrow, Poster, Text } from '@/shared/ui/kit/Typography';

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
  const caption = planDone ? `план выполнен · ${done} из ${planned}` : setCaption(number, planned);

  return (
    <Rise>
      <View className="gap-2.5 pb-3">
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
          <Poster size={compact ? 'md' : 'lg'}>{view.today}</Poster>
        ) : view.target ? (
          // Расчётная цель — кнопка: по ней видно, из чего она посчитана. Подчёркнутая причина — намёк на нажатие
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Цель ${view.now.text}: почему такая`}
            className="gap-2.5"
            onPress={() => {
              haptic.tap();
              onWhy();
            }}
          >
            <Poster size={compact ? 'xl' : '3xl'} tone="primary" fit>
              {view.now.text}
            </Poster>
            <Text size="xs" tone="muted" className="underline decoration-dotted">
              {view.now.note}
            </Text>
          </Pressable>
        ) : (
          <>
            <Poster size={compact ? 'xl' : '3xl'} tone="primary" fit>
              {view.now.text}
            </Poster>
            <Text size="xs" tone="muted">
              {view.now.note}
            </Text>
          </>
        )}
      </View>
      {/* Упражнение раньше не делали — сравнивать не с чем, строки нет.
          Строка — кнопка: по ней вся история упражнения, не уходя с тренировки */}
      {view.last ? (
        <Pressable
          accessibilityRole="button"
          className="border-border active:bg-mist flex-row items-center justify-between gap-2 border-y-[1.5px] py-2.5"
          onPress={() => {
            haptic.tap();
            onHistory();
          }}
        >
          <View className="min-w-0 flex-1 gap-0.5">
            <Eyebrow>{`прошлый раз · ${view.last.date}`}</Eyebrow>
            <Text size="sm" className="tabular-nums">
              {view.last.text}
            </Text>
          </View>
          <Icon as={ChevronRight} className="text-foreground/40 size-5" />
        </Pressable>
      ) : null}
    </Rise>
  );
};
