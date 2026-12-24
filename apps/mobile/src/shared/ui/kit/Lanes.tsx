import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { cn } from '@/shared/lib/utils';
import { useTheme } from '@/shared/theme/ThemeProvider';

import { Lanes as Stripes } from './Patterns';

// Шаг разметки — как sb-lanes во фронте и в Patterns: на него сдвигаем дорожки по кругу
const STEP = 14;

type LanesProps = {
  /** Дорожки едут: идёт круг суперсета — как sb-lanes-run */
  running?: boolean;
  /** Цвет под фазу; по умолчанию синие */
  color?: string;
  className?: string;
};

// Беговые дорожки — фирменная разметка блоков, порт утилиты sb-lanes. Прозрачность задаёт className
export const Lanes = ({ running, color, className }: LanesProps) => {
  const { colors } = useTheme();
  const still = useReducedMotion();
  const shift = useSharedValue(0);

  useEffect(() => {
    if (!running || still) {
      cancelAnimation(shift);
      shift.set(0);
      return;
    }
    shift.set(0);
    shift.set(withRepeat(withTiming(STEP, { duration: 900, easing: Easing.linear }), -1, false));
  }, [running, shift, still]);

  const move = useAnimatedStyle(() => ({ transform: [{ translateX: shift.value }] }));

  return (
    <View pointerEvents="none" className={cn('absolute inset-0 overflow-hidden', className)}>
      {/* Шире экрана на шаг слева: при сдвиге на STEP вправо край не оголяется */}
      <Animated.View className="absolute inset-y-0 right-0" style={[{ left: -STEP }, move]}>
        <Stripes color={color ?? colors.blue} />
      </Animated.View>
    </View>
  );
};
