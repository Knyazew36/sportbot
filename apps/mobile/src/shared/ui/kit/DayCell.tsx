import { Children, type ReactNode } from 'react';
import { View } from 'react-native';
import { Pause, X } from 'lucide-react-native';

import { haptic } from '@/shared/lib/haptics';
import { chunk, cn } from '@/shared/lib/utils';

import { DAY_MARK, DAY_TODAY, type DayCellMark } from './day-marks';
import { Icon } from './Icon';
import { PRESS } from './press';
import { Pressable } from './Pressable';
import { Text } from './Typography';

const SIGN = { missed: X, paused: Pause } as const;

const signOf = (mark: DayCellMark) => (mark === 'missed' || mark === 'paused' ? SIGN[mark] : null);

type DayCellProps = {
  number: number | string;
  mark: DayCellMark;
  isToday?: boolean;
  /** День соседнего месяца */
  outside?: boolean;
  selected?: boolean;
  onPress?: () => void;
  accessibilityLabel: string;
  className?: string;
};

// День месячного календаря. Число видно всегда; пропуск и паузу отличает ещё и значок, а не только цвет
export const DayCell = ({ number, mark, isToday, outside, selected, onPress, accessibilityLabel, className }: DayCellProps) => {
  const sign = signOf(mark);
  const look = isToday && mark !== 'done' ? { ...DAY_MARK[mark], box: cn(DAY_MARK[mark].box, DAY_TODAY.box), text: DAY_TODAY.text } : DAY_MARK[mark];

  const circle = (
    // Кольцо выбранного — отдельной рамкой вокруг: ring-offset фронта в RN нет
    <View className={cn('size-11 items-center justify-center rounded-full border-2', selected ? 'border-sb-ink' : 'border-transparent', outside && 'opacity-35', className)}>
      <View className={cn('size-9 items-center justify-center rounded-full', look.box)}>
        <Text medium maxFontSizeMultiplier={1.2} className={cn('font-sans-bold tabular-nums', look.text)}>
          {number}
        </Text>
        {sign ? <Icon as={sign} strokeWidth={3} className={cn('absolute bottom-0.5 size-2.5', look.text)} /> : null}
        {/* Засчитанный сегодняшний день кольцо не получает — отмечаем точкой */}
        {isToday && mark === 'done' ? <View className="bg-sb-paper absolute bottom-1 size-1 rounded-full" /> : null}
      </View>
    </View>
  );

  return onPress ? (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ selected }}
      onPress={() => {
        haptic.tap();
        onPress();
      }}
      className={PRESS}
    >
      {circle}
    </Pressable>
  ) : (
    <View accessible accessibilityRole="image" accessibilityLabel={accessibilityLabel}>
      {circle}
    </View>
  );
};

/** Сетка месяца с шапкой дней недели. Пустые ячейки перед первым числом кладёт вызывающий (<View />) */
export const MonthGrid = ({ weekdays, children, className }: { weekdays: string[]; children: ReactNode; className?: string }) => (
  <View className={cn('gap-1', className)}>
    <View className="flex-row">
      {weekdays.map((day) => (
        <Text key={day} size="2xs" className="flex-1 text-center text-sb-ink/45">
          {day}
        </Text>
      ))}
    </View>
    {chunk(Children.toArray(children), 7).map((week, i) => (
      <View key={i} className="flex-row">
        {week.map((day, j) => (
          <View key={j} className="flex-1 items-center">
            {day}
          </View>
        ))}
        {Array.from({ length: 7 - week.length }, (_, j) => (
          <View key={`empty${j}`} className="flex-1" />
        ))}
      </View>
    ))}
  </View>
);

/** Легенда меток дня: тот же кружок и значок, что в клетке */
export const DayLegend = ({ items, className }: { items: { mark: DayCellMark; label: string }[]; className?: string }) => (
  <View className={cn('flex-row flex-wrap justify-center gap-x-4 gap-y-2', className)}>
    {items.map(({ mark, label }) => {
      const sign = signOf(mark);
      return (
        <View key={mark} className="flex-row items-center gap-1.5">
          <View className={cn('size-4 items-center justify-center rounded-full', DAY_MARK[mark].box)}>
            {sign ? <Icon as={sign} strokeWidth={3} className={cn('size-2.5', DAY_MARK[mark].text)} /> : null}
          </View>
          <Text size="2xs" className="text-sb-ink/55">
            {label}
          </Text>
        </View>
      );
    })}
  </View>
);
