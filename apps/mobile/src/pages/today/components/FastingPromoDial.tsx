import { useEffect } from 'react';
import { View } from 'react-native';
import { Utensils } from 'lucide-react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedProps,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';

import { useTheme } from '@/shared/theme/ThemeProvider';
import { Icon } from '@/shared/ui/kit/Icon';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const SIZE = 76;
const RADIUS = 31;
const STROKE = 9;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
// 16 часов из 24
const ARC = CIRCUMFERENCE * 0.67;

// Цикл sb-fast-arc фронта, 4.8 с: 45% дуга наполняется, до 82% стоит, к концу гаснет
const FILL_MS = 2160;
const HOLD_MS = 1776;
const FADE_MS = 864;
const EASING = Easing.bezier(0.45, 0, 0.25, 1);

// Маленький круг суток: дуга 16 часов наполняется от 20:00 — тот же образ, что на экране настройки
export const FastingPromoDial = () => {
  const { colors } = useTheme();
  const still = useReducedMotion();
  // 0→1 — дуга наполняется, 1→2 — гаснет
  const phase = useSharedValue(still ? 1 : 0);

  useEffect(() => {
    if (still) {
      phase.set(1);
      return;
    }
    phase.set(
      withRepeat(
        withSequence(
          withTiming(0, { duration: 0 }),
          withTiming(1, { duration: FILL_MS, easing: EASING }),
          withDelay(HOLD_MS, withTiming(2, { duration: FADE_MS, easing: EASING })),
        ),
        -1,
      ),
    );
    return () => cancelAnimation(phase);
  }, [phase, still]);

  const arc = useAnimatedProps(() => ({
    strokeDashoffset: ARC * (1 - Math.min(phase.value, 1)),
    opacity: 1 - Math.max(0, phase.value - 1),
  }));

  return (
    <View importantForAccessibility="no-hide-descendants" className="size-[76px] shrink-0 items-center justify-center">
      {/* Поворот ставит начало дуги на 20:00 круга суток. Классы — на View: Svg className не понимает */}
      <View className="absolute inset-0 rotate-[210deg]">
        <Svg width={SIZE} height={SIZE}>
          <Circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            fill="none"
            stroke={colors.paper}
            strokeOpacity={0.25}
            strokeWidth={STROKE}
          />
          <AnimatedCircle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            fill="none"
            stroke={colors.paper}
            strokeWidth={STROKE}
            strokeLinecap="round"
            strokeDasharray={[ARC, CIRCUMFERENCE]}
            animatedProps={arc}
          />
        </Svg>
      </View>
      {/* Иконка своим слоем по центру круга: не зависит от того, как разложилась картинка дуги */}
      <View className="absolute inset-0 items-center justify-center">
        <Icon as={Utensils} strokeWidth={2.2} className="size-6 text-sb-paper" />
      </View>
    </View>
  );
};
