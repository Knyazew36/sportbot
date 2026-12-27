import { useEffect, useRef, useState } from 'react';
import { ScrollView, View, type ScrollViewInstance } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { haptic } from '@/shared/lib/haptics';
import { cn } from '@/shared/lib/utils';
import { useTheme } from '@/shared/theme/ThemeProvider';

import { Icon } from './Icon';
import { SLIDE } from './motion';
import { PRESS } from './press';
import { Pressable } from './Pressable';
import { Text, TextClassContext } from './Typography';

type SoftTabsProps<T extends string> = {
  options: readonly { value: T; label: string; icon?: LucideIcon; count?: number }[];
  value: T;
  onValueChange: (value: T) => void;
  /** Растянуть на всю ширину равными долями */
  stretch?: boolean;
  size?: 'md' | 'sm';
  ariaLabel?: string;
  className?: string;
};

type Box = { x: number; width: number };

// Вкладки разделов и выбор одного из нескольких: выбранное отмечает скользящая пилюля
export const SoftTabs = <T extends string>({
  options,
  value,
  onValueChange,
  stretch,
  size = 'md',
  ariaLabel,
  className,
}: SoftTabsProps<T>) => {
  const { scheme } = useTheme();
  const activeIndex = options.findIndex((option) => option.value === value);
  const [boxes, setBoxes] = useState<Record<string, Box>>({});
  const scroller = useRef<ScrollViewInstance>(null);
  const viewWidth = useRef(0);
  const offset = useRef(0);
  const placed = useRef(false);
  const x = useSharedValue(0);
  const width = useSharedValue(0);

  const box = activeIndex >= 0 ? boxes[options[activeIndex]!.value] : undefined;

  useEffect(() => {
    if (!box) return;
    // Первое появление — сразу на месте: пилюля не должна вырастать из угла на глазах
    x.set(placed.current ? withTiming(box.x, SLIDE) : box.x);
    width.set(placed.current ? withTiming(box.width, SLIDE) : box.width);
    // Длинная лента подъезжает к выбранному
    const left = box.x - 24;
    const right = box.x + box.width + 24;
    const view = viewWidth.current;
    if (view > 0) {
      const target = left < offset.current ? left : right > offset.current + view ? right - view : null;
      if (target !== null) scroller.current?.scrollTo({ x: Math.max(0, target), animated: placed.current });
    }
    placed.current = true;
  }, [box?.x, box?.width, box, width, x]);

  const pill = useAnimatedStyle(() => ({ width: width.value, transform: [{ translateX: x.value }] }));

  return (
    <View className={cn('bg-sb-ink/6 max-w-full overflow-hidden rounded-full px-1', stretch ? 'self-stretch' : 'self-start', className)}>
      <ScrollView
        ref={scroller}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        className="grow-0 rounded-full"
        // Поля по вертикали внутри прокрутки: на Android hitSlop не выходит за родителя, а вкладке нужно 44pt
        contentContainerStyle={{ paddingVertical: 4, flexGrow: stretch ? 1 : undefined }}
        scrollEventThrottle={16}
        onLayout={(e) => (viewWidth.current = e.nativeEvent.layout.width)}
        onScroll={(e) => (offset.current = e.nativeEvent.contentOffset.x)}
      >
        <View accessibilityRole="tablist" accessibilityLabel={ariaLabel} className={cn('flex-row', stretch && 'grow')}>
          {box ? (
            <Animated.View className="absolute inset-y-0 left-0" style={pill}>
              {/* В тёмной теме бумага плитки темнее дорожки, поэтому пилюля там высветляется чернилами */}
              <View className={cn('flex-1 rounded-full', scheme === 'dark' ? 'bg-sb-ink/15' : 'bg-sb-sheet')} />
            </Animated.View>
          ) : null}
          {options.map(({ value: key, label, icon, count }) => {
            const active = key === value;
            const color = active ? 'text-sb-ink' : 'text-sb-ink/60';
            return (
              <Pressable
                key={key}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                hitSlop={{ top: 6, bottom: 6 }}
                onPress={() => {
                  if (active) return;
                  haptic.tap();
                  onValueChange(key);
                }}
                onLayout={(e) => {
                  const { x: left, width: w } = e.nativeEvent.layout;
                  setBoxes((prev) =>
                    prev[key]?.x === left && prev[key]?.width === w ? prev : { ...prev, [key]: { x: left, width: w } },
                  );
                }}
                className={cn(
                  'flex-row items-center justify-center gap-1.5 rounded-full',
                  size === 'sm' ? 'h-9 px-3' : 'h-10 px-4',
                  stretch && 'grow',
                  PRESS,
                )}
              >
                <TextClassContext.Provider value={color}>
                  {icon ? <Icon as={icon} className="size-4 shrink-0" /> : null}
                  <Text size={size === 'sm' ? 'xs' : 'sm'} numberOfLines={1} className="font-sans-bold">
                    {label}
                  </Text>
                  {count !== undefined ? (
                    <Text size="2xs" className="opacity-55 tabular-nums">
                      {count}
                    </Text>
                  ) : null}
                </TextClassContext.Provider>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
};
