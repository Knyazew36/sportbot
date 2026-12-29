import { useWindowDimensions, View } from 'react-native';
import Svg, { Line } from 'react-native-svg';

import { dialTicks } from '@sportbot/api/entities/fasting';

import { Clock, Text } from '@/shared/ui/kit/Typography';

type DialProps = {
  /** Доля пройденного отрезка 0..1 */
  progress: number;
  /** Что отсчитывается: «не ешь ещё», «можно есть ещё» */
  label: string;
  time: string;
  seconds: string;
  /** До какого часа */
  note: string;
  accessibilityLabel: string;
  /** Цвета значениями: деления рисуются в SVG, класс туда не доходит */
  bar: string;
  track: string;
  trackOpacity: number;
};

// Поля карточки и её отступы от краёв экрана
const CARD_GUTTERS = 64;

// Крупный циферблат голодания: деления секундомера во всю карточку и остаток внутри. Один на обе фазы
export const Dial = ({
  progress,
  label,
  time,
  seconds,
  note,
  accessibilityLabel,
  bar,
  track,
  trackOpacity,
}: DialProps) => {
  const { width } = useWindowDimensions();
  const size = Math.min(300, width - CARD_GUTTERS);

  return (
    <View className="items-center justify-center self-center">
      <Svg width={size} height={size}>
        {dialTicks(progress, size).map(({ done, head, ...line }, i) => (
          <Line
            key={i}
            {...line}
            stroke={done || head ? bar : track}
            opacity={done || head ? 1 : trackOpacity}
            strokeWidth={head ? 8 : 6}
            strokeLinecap="round"
          />
        ))}
      </Svg>
      <View
        accessible
        accessibilityRole="timer"
        accessibilityLabel={accessibilityLabel}
        className="absolute inset-0 items-center justify-center gap-2"
      >
        <Text size="sm" className="opacity-70">
          {label}
        </Text>
        {/* Часы и секунды — отдельными Clock: только у него цифры держат ширину и время не дёргается */}
        <View className="flex-row items-baseline">
          <Clock size="4xl">{time}</Clock>
          <Clock size="md" className="opacity-60">
            {seconds}
          </Clock>
        </View>
        <Text medium>{note}</Text>
      </View>
    </View>
  );
};
