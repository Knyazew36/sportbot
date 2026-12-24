import { View } from 'react-native';

import { useWorkoutElapsed } from '@/shared/lib/hooks/use-workout-elapsed';
import { LiveDot } from '@/shared/ui/kit/LiveDot';
import { Clock, Eyebrow, Poster } from '@/shared/ui/kit/Typography';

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
// Разделитель — левой рамкой второй ячейки: divide-* в Uniwind нет
export const FocusScoreboard = ({ sets, startedAt }: { sets: FocusSets; startedAt: string }) => {
  const elapsed = useWorkoutElapsed(startedAt);
  const over = sets.planned > 0 && sets.number > sets.planned;
  const unit = sets.unit ?? 'подход';
  return (
    <View className="border-border flex-row border-[1.5px]">
      <View
        accessible
        accessibilityLabel={`${unit} ${sets.number}${sets.planned > 0 ? ` из ${sets.planned}` : ''}`}
        className="flex-1 gap-1.5 px-3 py-2"
      >
        <View className="h-3 flex-row items-center justify-between gap-2">
          <Eyebrow tone={over ? 'primary' : 'muted'}>{over ? 'сверх плана' : unit}</Eyebrow>
          {!over && sets.planned > 0 && sets.planned <= MAX_PIPS && <SetPips {...sets} />}
        </View>
        <Poster size="lg" tone={over ? 'primary' : 'inherit'}>
          {sets.number}
          {/* Знак плана мельче цифры — 0.5em от кегля lg */}
          {sets.planned > 0 && <Poster className="text-muted-foreground text-[14px] leading-[14px]">{`/${sets.planned}`}</Poster>}
        </Poster>
      </View>
      <View
        accessible
        accessibilityRole="timer"
        accessibilityLabel={`Время тренировки ${elapsed}`}
        className="border-border flex-1 gap-1.5 border-l-[1.5px] px-3 py-2"
      >
        <View className="h-3 flex-row items-center gap-1.5">
          <LiveDot />
          <Eyebrow>всего</Eyebrow>
        </View>
        <Clock size="md">{elapsed}</Clock>
      </View>
    </View>
  );
};
