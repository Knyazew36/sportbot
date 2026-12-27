import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { ReduceMotion, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';

import { cn } from '@/shared/lib/utils';

import { SLIDE } from './motion';

type RangeBarProps = {
  value: number;
  /** Конец шкалы */
  max: number;
  /** Ориентир: подсвеченный участок дорожки */
  from: number;
  to: number;
  /** Задержка заливки, секунды — строки списка заполняются по очереди */
  delay?: number;
  className?: string;
};

// Полоса значения на общей шкале с участком нормы. Украшение: число и вывод словами пишет вызывающий
export const RangeBar = ({ value, max, from, to, delay = 0, className }: RangeBarProps) => {
  const share = (v: number) => (max > 0 ? (Math.min(v, max) / max) * 100 : 0);
  const fill = share(value);
  const width = useSharedValue(0);

  useEffect(() => {
    width.set(withDelay(delay * 1000, withTiming(fill, { ...SLIDE, duration: 800 }), ReduceMotion.System));
  }, [delay, fill, width]);

  const style = useAnimatedStyle(() => ({ width: `${width.value}%` }));

  return (
    <View
      importantForAccessibility="no-hide-descendants"
      className={cn('bg-sb-ink/6 h-3 overflow-hidden rounded-full', className)}
    >
      <View className="bg-sb-ink/10 absolute inset-y-0" style={{ left: `${share(from)}%`, width: `${share(to - from)}%` }} />
      {/* Доли подхода дают полоску в пиксель — без минимума она не отличается от пустой дорожки */}
      <Animated.View className="h-full" style={[{ minWidth: value > 0 ? 12 : 0 }, style]}>
        <View className="bg-sb-blue flex-1 rounded-full" />
      </Animated.View>
    </View>
  );
};
