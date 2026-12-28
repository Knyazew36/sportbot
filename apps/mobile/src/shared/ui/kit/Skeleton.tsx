import { useEffect, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { cn } from '@/shared/lib/utils';

/** Мерцание того, что ещё грузится */
export const Pulse = ({ className, children }: { className?: string; children?: ReactNode }) => {
  const still = useReducedMotion();
  const pulse = useSharedValue(1);

  useEffect(() => {
    if (still) return;
    pulse.set(withRepeat(withTiming(0.5, { duration: 1000, easing: Easing.inOut(Easing.ease) }), -1, true));
  }, [pulse, still]);

  const style = useAnimatedStyle(() => ({ opacity: pulse.value }));

  return (
    <Animated.View className={className} style={style}>
      {children}
    </Animated.View>
  );
};

/** Заглушка плитки на время загрузки; высоту и ширину задаёт className */
export const SkeletonTile = ({ className }: { className?: string }) => (
  <Pulse className={cn('rounded-tile bg-sb-ink/6 h-24', className)} />
);

/** Полоска на месте строки текста или кнопки. Сама не мерцает — кладётся внутрь Pulse */
export const SkeletonLine = ({ className }: { className?: string }) => (
  <View className={cn('bg-sb-ink/6 rounded-full', className)} />
);

/** Строки внутри мягкой плитки — повторяют форму RowGroup, чтобы экран не прыгал, когда придут данные */
export const SkeletonRows = ({ rows = 4 }: { rows?: number }) => (
  <View accessibilityLabel="Загрузка" accessibilityState={{ busy: true }} className="bg-sb-sheet rounded-tile overflow-hidden">
    <Pulse>
      {Array.from({ length: rows }, (_, i) => (
        <View key={i} className="min-h-16 flex-row items-center gap-3 px-4 py-3">
          {i > 0 ? <View className="bg-sb-ink/10 absolute top-0 right-0 left-[68px]" style={{ height: StyleSheet.hairlineWidth }} /> : null}
          <View className="bg-sb-ink/6 size-10 shrink-0 rounded-full" />
          <View className="flex-1 gap-2">
            <View className="bg-sb-ink/6 h-4 w-2/3 rounded-full" />
            <View className="bg-sb-ink/6 h-3 w-1/3 rounded-full" />
          </View>
        </View>
      ))}
    </Pulse>
  </View>
);
