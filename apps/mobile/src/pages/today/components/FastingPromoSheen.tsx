import { useEffect } from 'react';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

// Цикл sb-live-sheen фронта, 6 с: 45% блик идёт через баннер, остальное время ждёт за краем
const PASS_MS = 2700;
const WAIT_MS = 3300;
const START_DELAY_MS = 800;

// Блик по баннеру: редкий проход светлой полосы слева направо. Ширина баннера нужна числом —
// процентов от собственной ширины в анимированном transform нет
export const FastingPromoSheen = ({ width }: { width: number }) => {
  const still = useReducedMotion();
  const pass = useSharedValue(0);
  const band = width / 2;

  useEffect(() => {
    if (still) return;
    pass.set(
      withDelay(
        START_DELAY_MS,
        withRepeat(
          withSequence(
            withTiming(0, { duration: 0 }),
            withTiming(1, { duration: PASS_MS, easing: Easing.bezier(0.45, 0, 0.25, 1) }),
            withDelay(WAIT_MS, withTiming(1, { duration: 0 })),
          ),
          -1,
        ),
      ),
    );
    return () => cancelAnimation(pass);
  }, [pass, still]);

  const move = useAnimatedStyle(() => ({ transform: [{ translateX: band * (-1.2 + 4.4 * pass.value) }] }));

  if (still || !width) return null;

  return (
    <Animated.View
      pointerEvents="none"
      importantForAccessibility="no-hide-descendants"
      className="absolute inset-y-0 left-0"
      style={[{ width: band }, move]}
    >
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id="fasting-promo-sheen" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0.25" stopColor="#fff" stopOpacity={0} />
            <Stop offset="0.5" stopColor="#fff" stopOpacity={0.5} />
            <Stop offset="0.75" stopColor="#fff" stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#fasting-promo-sheen)" />
      </Svg>
    </Animated.View>
  );
};
