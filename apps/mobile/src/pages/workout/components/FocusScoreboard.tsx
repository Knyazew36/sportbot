import { useWindowDimensions, View } from 'react-native';

import { useWorkoutElapsed } from '@/shared/lib/hooks/use-workout-elapsed';
import { LiveDot } from '@/shared/ui/kit/LiveDot';
import { timerFontSize } from '@/shared/ui/kit/timer-size';
import { Clock, Text } from '@/shared/ui/kit/Typography';
import { Num } from '@/widgets/workout/Num';
import { upperFirst } from '@/widgets/workout/upper-first';

import { MAX_PIPS } from './set-pips';
import { SetPips } from './SetPips';

export type FocusSets = {
  /** Крупная цифра: идущий подход, следующий на отдыхе, а при выполненном плане — сделанные */
  number: number;
  done: number;
  planned: number;
  /** Что считаем: подход или круг суперсета */
  unit?: 'подход' | 'круг';
};

// Табло шапки: подход и общее время на равных ячейках — оба читаются с вытянутой руки.
export const FocusScoreboard = ({ sets, startedAt }: { sets: FocusSets; startedAt: string }) => {
  const elapsed = useWorkoutElapsed(startedAt);
  const { width } = useWindowDimensions();
  const over = sets.planned > 0 && sets.number > sets.planned;
  const unit = sets.unit ?? 'подход';
  return (
    <View className="flex-row gap-2">
      <View
        accessible
        accessibilityLabel={`${unit} ${sets.number}${sets.planned > 0 ? ` из ${sets.planned}` : ''}`}
        className="bg-sb-sheet rounded-inner flex-1 gap-1.5 p-3"
      >
        <View className="h-4 flex-row items-center justify-between gap-2">
          <Text size="xs" tone={over ? 'primary' : 'muted'}>
            {over ? 'Сверх плана' : upperFirst(unit)}
          </Text>
          {!over && sets.planned > 0 && sets.planned <= MAX_PIPS && <SetPips {...sets} />}
        </View>
        <Num size="lg" tone={over ? 'primary' : 'inherit'}>
          {sets.number}
          {/* Знак плана мельче цифры — 0.5em от кегля lg */}
          {sets.planned > 0 && <Num className="text-muted-foreground text-[14px] leading-[14px]">{`/${sets.planned}`}</Num>}
        </Num>
      </View>
      <View
        accessible
        accessibilityRole="timer"
        accessibilityLabel={`Время тренировки ${elapsed}`}
        className="bg-sb-sheet rounded-inner flex-1 gap-1.5 p-3"
      >
        <View className="h-4 flex-row items-center gap-1.5">
          <LiveDot />
          <Text size="xs" tone="muted">
            Всего
          </Text>
        </View>
        {/* Половина экрана без полей: час с лишним должен умещаться в ячейку */}
        <Clock fontSize={timerFontSize(elapsed, 34, width / 2 - 48)}>{elapsed}</Clock>
      </View>
    </View>
  );
};
