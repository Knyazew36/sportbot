import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

type ProgressProps = {
  total: number;
  /** Текущий шаг с нуля */
  current: number;
};

const Segment = ({ filled }: { filled: boolean }) => {
  const progress = useSharedValue(filled ? 1 : 0);
  useEffect(() => {
    progress.value = withTiming(filled ? 1 : 0, { duration: 300 });
  }, [filled, progress]);
  const style = useAnimatedStyle(() => ({ width: `${progress.value * 100}%` }));

  return (
    <View className="bg-sb-ink/10 h-2 flex-1 overflow-hidden rounded-full">
      <Animated.View style={[{ height: '100%' }, style]}>
        <View className="bg-sb-ink flex-1 rounded-full" />
      </Animated.View>
    </View>
  );
};

// Полоса шагов: пройденный отрезок наливается слева направо
export const Progress = ({ total, current }: ProgressProps) => (
  <View
    accessible
    accessibilityRole="progressbar"
    accessibilityLabel={`Шаг ${current + 1} из ${total}`}
    className="flex-1 flex-row gap-1.5"
  >
    {Array.from({ length: total }, (_, i) => (
      <Segment key={i} filled={i <= current} />
    ))}
  </View>
);
