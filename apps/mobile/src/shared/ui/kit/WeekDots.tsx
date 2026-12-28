import { View } from 'react-native';
import { Check, Pause, X } from 'lucide-react-native';

import { haptic } from '@/shared/lib/haptics';
import { cn } from '@/shared/lib/utils';

import { DAY_MARK, DAY_TODAY } from './day-marks';
import { Icon } from './Icon';
import { PRESS } from './press';
import { Pressable } from './Pressable';
import { Text } from './Typography';

export type WeekDot = {
  key: string;
  /** «Пн» */
  label: string;
  number: number | string;
  mark: 'done' | 'missed' | 'paused' | 'plan' | 'rest';
  isToday?: boolean;
  ariaLabel: string;
  onPress?: () => void;
};

const SIGN = { done: Check, missed: X, paused: Pause } as const;

const DotContent = ({ day, color }: { day: WeekDot; color: string }) =>
  day.mark === 'done' || day.mark === 'missed' || day.mark === 'paused' ? (
    <Icon as={SIGN[day.mark]} strokeWidth={day.mark === 'done' ? 3 : 2.5} className={cn('size-4', color)} />
  ) : (
    <Text medium maxFontSizeMultiplier={1.2} className={cn('font-sans-bold tabular-nums', color)}>
      {day.number}
    </Text>
  );

// Неделя кружками: ход недели виден одним взглядом, без календаря
type WeekDotsProps = {
  days: WeekDot[];
  /** Заливка засчитанного дня, если неделя не синяя: голодание */
  doneClassName?: string;
  className?: string;
};

export const WeekDots = ({ days, doneClassName, className }: WeekDotsProps) => (
  <View className={cn('flex-row', className)}>
    {days.map((day) => {
      // Сегодня ещё не закрыто — сплошное кольцо вместо пунктира плана
      const ring = day.isToday && day.mark !== 'done';
      const color = ring ? DAY_TODAY.text : DAY_MARK[day.mark].text;
      const circle = (
        <View className={cn('size-10 items-center justify-center rounded-full', DAY_MARK[day.mark].box, day.mark === 'done' && doneClassName, ring && DAY_TODAY.box)}>
          <DotContent day={day} color={color} />
        </View>
      );
      return (
        <View key={day.key} className="flex-1 items-center gap-1.5">
          <Text size="2xs" className={day.isToday ? 'font-sans-bold text-sb-ink' : 'text-sb-ink/45'}>
            {day.label}
          </Text>
          {day.onPress ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={day.ariaLabel}
              hitSlop={4}
              onPress={() => {
                haptic.tap();
                day.onPress?.();
              }}
              className={PRESS}
            >
              {circle}
            </Pressable>
          ) : (
            <View accessible accessibilityRole="image" accessibilityLabel={day.ariaLabel}>
              {circle}
            </View>
          )}
        </View>
      );
    })}
  </View>
);
