import { View } from 'react-native';
import { ArrowDownRight, ArrowRight, ArrowUpRight, ChevronRight } from 'lucide-react-native';

import type { StatsE1rmSetResponseDto } from '@sportbot/api/generated/model';

import { cn } from '@/shared/lib/utils';
import { Icon } from '@/shared/ui/kit/Icon';
import { Tile } from '@/shared/ui/kit/Tile';
import { Poster, Text, Unit } from '@/shared/ui/kit/Typography';

import { FLAT_KG, kg, ROUGH_REPS } from '../model/e1rm';

type E1rmCardProps = {
  e1rm: StatsE1rmSetResponseDto;
  /** «лучший за 3 месяца» или «по последней тренировке» */
  label: string;
  /** Изменение оценки за период, кг; null — точек меньше двух, направления нет */
  trend: number | null;
  /** «за 3 месяца» */
  periodText: string;
  onOpen: () => void;
};

// Куда идёт оценка: вверх — синим, вниз — красным, на месте — серым. Сразу на плитке, без открытия шторки
const Trend = ({ trend, periodText }: { trend: number; periodText: string }) => {
  const dir = trend >= FLAT_KG ? 'up' : trend <= -FLAT_KG ? 'down' : 'flat';
  const TrendIcon = dir === 'up' ? ArrowUpRight : dir === 'down' ? ArrowDownRight : ArrowRight;
  const color = dir === 'up' ? 'text-sb-blue' : dir === 'down' ? 'text-sb-danger' : 'text-sb-ink/55';

  return (
    <View className="shrink-0 items-end gap-0.5">
      <View className="flex-row items-center gap-0.5">
        <Icon as={TrendIcon} className={cn('size-5', color)} strokeWidth={2.5} />
        <Poster size="sm" numeric className={color}>
          {dir === 'flat' ? '0' : `${trend > 0 ? '+' : '−'}${kg(Math.abs(trend))}`}
        </Poster>
      </View>
      <Text size="2xs" className={color}>
        {dir === 'flat' ? 'на месте' : 'кг'} {periodText}
      </Text>
    </View>
  );
};

// Расчётный 1ПМ — не замер, а оценка: знак «≈» и переход к объяснению, как он считается
export const E1rmCard = ({ e1rm, label, trend, periodText, onOpen }: E1rmCardProps) => (
  <Tile onPress={onOpen} className="gap-2">
    <Text size="sm" className="text-sb-ink/55">
      Расчётный максимальный вес на раз
    </Text>
    <View className="flex-row items-end justify-between gap-3">
      <Poster size="2xl" numeric fit className="min-w-0 shrink py-1">
        ≈{kg(e1rm.value)}
        <Unit>кг</Unit>
      </Poster>
      {trend != null && <Trend trend={trend} periodText={periodText} />}
    </View>
    <Text size="xs" className="text-sb-ink/55">
      {label}, из {kg(e1rm.weight)} кг × {e1rm.reps}
      {e1rm.reps > ROUGH_REPS && ', грубо'}
    </Text>
    <View className="flex-row items-center">
      <Text size="xs" medium className="text-sb-ink">
        как считается
      </Text>
      <Icon as={ChevronRight} className="text-sb-ink size-4" />
    </View>
  </Tile>
);
