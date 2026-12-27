import { View } from 'react-native';
import Animated, { FadeIn, FadeOut, Keyframe, useReducedMotion, ZoomOut } from 'react-native-reanimated';

import { Title } from '@/shared/ui/kit/Typography';

// Удар печатью: крупно и с поворотом → на место под наклоном -6°. Пружину фронта заменяет кривая с перелётом
const STAMP_IN = new Keyframe({
  0: { opacity: 0, transform: [{ scale: 2.4 }, { rotate: '-14deg' }] },
  70: { opacity: 1, transform: [{ scale: 0.96 }, { rotate: '-5deg' }] },
  100: { opacity: 1, transform: [{ scale: 1 }, { rotate: '-6deg' }] },
}).duration(320);

// Штамп поверх экрана: «КРУГ 2 ✓». Мягкий вариант kit/Stamp — как во фронте: синяя плашка без рамки и тени.
// Сквозной для пальца: под ним уже открывается следующий экран
export const RoundStamp = ({ text }: { text: string | null }) => {
  const still = useReducedMotion();

  return (
    <View
      pointerEvents="none"
      accessibilityLiveRegion="polite"
      className="absolute inset-0 z-50 items-center justify-center px-gutter"
    >
      {text ? (
        <Animated.View
          key={text}
          entering={still ? FadeIn.duration(150) : STAMP_IN}
          exiting={still ? FadeOut.duration(150) : ZoomOut.duration(180)}
          style={{ transform: [{ rotate: '-6deg' }] }}
        >
          <View className="bg-sb-blue rounded-tile px-6 py-4">
            <Title size="2xl" numberOfLines={1} className="text-sb-paper text-center">
              {text}
            </Title>
          </View>
        </Animated.View>
      ) : null}
    </View>
  );
};
