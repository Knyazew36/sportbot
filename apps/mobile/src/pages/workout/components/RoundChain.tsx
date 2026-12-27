import { useEffect, useRef } from 'react';
import { View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { haptic } from '@/shared/lib/haptics';
import { cn } from '@/shared/lib/utils';
import { SLIDE } from '@/shared/ui/kit/motion';
import { Pressable } from '@/shared/ui/kit/Pressable';
import { Num } from '@/widgets/workout/Num';

export type ChargeLink = {
  label: string;
  /** Заряд звена 0..1: доля сделанных подходов или пройденный шаг круга */
  charge: number;
  state: 'done' | 'current' | 'idle';
};

type RoundChainProps = {
  links: ChargeLink[];
  /** Тап по звену: пагинация ленты карточек */
  onPick?: (index: number) => void;
  /** Меняется — цепочка вспыхивает: круг закрыт */
  burstKey?: string | number;
};

const clamp = (v: number) => Math.min(1, Math.max(0, v));

// Цепочка суперсета — мягкий вариант ChargeChain фронта: круглые звенья без рамок, заряжаются синим по ходу круга
export const RoundChain = ({ links, onPick, burstKey }: RoundChainProps) => {
  const still = useReducedMotion();
  const scale = useSharedValue(1);
  const mounted = useRef(false);

  // Вспышка круга: короткий удар масштабом, без него закрытие круга теряется
  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    if (still || burstKey === undefined) return;
    scale.set(withSequence(withTiming(1.08, { duration: 0 }), withTiming(1, { ...SLIDE, duration: 240 })));
  }, [burstKey, scale, still]);

  const burst = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <Animated.View className="flex-row items-center" style={burst}>
      {links.map((link, i) => (
        <View key={link.label} className="min-w-0 flex-1 flex-row items-center">
          {/* Сцепка заряжена, когда предыдущее звено пройдено */}
          {i > 0 && (
            <View className={cn('h-[3px] w-2 shrink-0 rounded-full', links[i - 1]!.state === 'done' ? 'bg-primary' : 'bg-foreground/10')} />
          )}
          <ChainLink link={link} still={still} onPress={onPick ? () => onPick(i) : undefined} />
        </View>
      ))}
    </Animated.View>
  );
};

type ChainLinkProps = { link: ChargeLink; still: boolean; onPress?: () => void };

const ChainLink = ({ link, still, onPress }: ChainLinkProps) => {
  const charge = useSharedValue(clamp(link.charge));
  const breath = useSharedValue(0.2);
  const current = link.state === 'current';

  useEffect(() => {
    const to = clamp(link.charge);
    charge.set(still ? to : withTiming(to, { duration: 450, easing: Easing.bezier(0.2, 0.8, 0.2, 1) }));
  }, [charge, link.charge, still]);

  // Текущее звено «дышит», пока заряд не дошёл: видно, где сейчас круг
  useEffect(() => {
    if (!current || still) return;
    breath.set(withRepeat(withTiming(0.8, { duration: 800, easing: Easing.inOut(Easing.ease) }), -1, true));
  }, [breath, current, still]);

  const fill = useAnimatedStyle(() => ({ transform: [{ scaleX: charge.value }] }));
  const pulse = useAnimatedStyle(() => ({ opacity: breath.value }));

  const body = (
    <View
      className={cn(
        'bg-sb-ink/6 min-w-0 flex-1 items-center justify-center overflow-hidden rounded-full',
        // Нажимаемое звено — цель под палец
        onPress ? 'h-12' : 'h-8',
        current && 'border-primary border-2',
      )}
    >
      <Animated.View className="bg-primary absolute inset-0" style={[{ transformOrigin: 'left' }, fill]} />
      {current && !still && <Animated.View className="bg-primary/25 absolute inset-0" style={pulse} />}
      {/* Светлая метка только на полностью залитом звене: на половинной заливке она терялась */}
      <Num size="sm" className={link.charge >= 1 ? 'text-primary-foreground' : 'text-foreground'}>
        {link.label}
      </Num>
    </View>
  );

  if (!onPress) return body;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: current }}
      className="min-w-0 flex-1 flex-row"
      onPress={() => {
        haptic.tap();
        onPress();
      }}
    >
      {body}
    </Pressable>
  );
};
