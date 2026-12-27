import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { cn } from '@/shared/lib/utils';

import { Glass } from './Glass';
import { Icon } from './Icon';
import { SLIDE } from './motion';
import { Pressable } from './Pressable';
import type { BlurTarget } from './screen-chrome';
import { TAB, tabBarBottom } from './tab-bar';
import { Text } from './Typography';

export type TabBarItem = {
  key: string;
  label: string;
  icon: LucideIcon;
  /** Сколько дел ждёт в разделе; ноль не показываем */
  badge?: number;
};

type TabBarProps = {
  items: TabBarItem[];
  activeIndex: number;
  onSelect: (key: string) => void;
  bottomInset: number;
  /** Контент под островом — его размывает стекло */
  target?: BlurTarget | null;
};

// Меню-остров: парит над контентом, подпись только у активного раздела. Пилюля едет transform-ом,
// пункты раздвигаются той же кривой — в каждом кадре они сходятся сами
export const TabBar = ({ items, activeIndex, onSelect, bottomInset, target }: TabBarProps) => {
  // Натуральные ширины подписей меряем невидимыми копиями: внутри свёрнутого пункта подпись обрезана
  const [widths, setWidths] = useState<Record<string, number>>({});
  const measured = items.every((item) => widths[item.key] !== undefined);
  const active = items[activeIndex];
  const activeWidth = TAB.item + (active ? (widths[active.key] ?? 0) : 0);
  const x = TAB.inset + activeIndex * (TAB.item + TAB.gap);

  const pillX = useSharedValue(x);
  const pillWidth = useSharedValue(activeWidth);
  const placed = useRef(false);

  useEffect(() => {
    // Первый замер ставит пилюлю на место без езды: иначе при запуске меню разъезжается на глазах
    pillX.set(placed.current ? withTiming(x, SLIDE) : x);
    pillWidth.set(placed.current ? withTiming(activeWidth, SLIDE) : activeWidth);
    if (measured) placed.current = true;
  }, [x, activeWidth, measured, pillX, pillWidth]);

  const pill = useAnimatedStyle(() => ({ width: pillWidth.value, transform: [{ translateX: pillX.value }] }));

  return (
    <View
      pointerEvents="box-none"
      className="absolute inset-x-0 bottom-0 items-center px-3"
      style={{ paddingTop: TAB.top, paddingBottom: tabBarBottom(bottomInset) }}
    >
      <View pointerEvents="none" className="absolute top-0 left-0 w-[600px] items-start opacity-0" aria-hidden>
        {items.map((item) => (
          <Text
            key={item.key}
            size="xs"
            numberOfLines={1}
            maxFontSizeMultiplier={1}
            className="font-sans-bold"
            style={{ paddingLeft: TAB.label }}
            onLayout={(e) => {
              const width = Math.ceil(e.nativeEvent.layout.width) + 1;
              setWidths((prev) => (prev[item.key] === width ? prev : { ...prev, [item.key]: width }));
            }}
          >
            {item.label}
          </Text>
        ))}
      </View>

      <Glass target={target} tone="bg-sb-sheet/90" className="border-sb-ink/10 overflow-hidden rounded-full border">
        <View accessibilityRole="tablist" className="flex-row" style={{ padding: TAB.inset, gap: TAB.gap }}>
          {active ? (
            <Animated.View className="absolute left-0" style={[{ top: TAB.inset, height: TAB.height }, pill]}>
              <View className="bg-sb-ink flex-1 rounded-full" />
            </Animated.View>
          ) : null}
          {items.map((item, index) => (
            <Tab
              key={item.key}
              item={item}
              active={index === activeIndex}
              width={index === activeIndex ? activeWidth : TAB.item}
              labelWidth={widths[item.key] ?? 0}
              onPress={() => onSelect(item.key)}
            />
          ))}
        </View>
      </Glass>
    </View>
  );
};

type TabProps = {
  item: TabBarItem;
  active: boolean;
  width: number;
  labelWidth: number;
  onPress: () => void;
};

const Tab = ({ item, active, width, labelWidth, onPress }: TabProps) => {
  const itemWidth = useSharedValue(width);
  const label = useSharedValue(active ? 1 : 0);
  const measured = useRef(false);

  useEffect(() => {
    itemWidth.set(measured.current ? withTiming(width, SLIDE) : width);
    if (labelWidth > 0) measured.current = true;
  }, [width, labelWidth, itemWidth]);

  useEffect(() => {
    // Подпись проявляется, пока пункт раздвигается, и гаснет быстрее — до того, как её обрежет
    label.set(withTiming(active ? 1 : 0, { ...SLIDE, duration: active ? 300 : 120 }));
  }, [active, label]);

  const box = useAnimatedStyle(() => ({ width: itemWidth.value }));
  const fade = useAnimatedStyle(() => ({ opacity: label.value }));

  return (
    <Animated.View style={box}>
      <Pressable
        accessibilityRole="tab"
        accessibilityState={{ selected: active }}
        accessibilityLabel={item.badge ? `${item.label}, ждут: ${item.badge}` : item.label}
        unstable_pressDelay={0}
        onPress={onPress}
        className="flex-row items-center overflow-hidden rounded-full px-[11px] active:scale-95"
        style={{ height: TAB.height }}
      >
        <Icon as={item.icon} strokeWidth={active ? 2.2 : 1.8} className={cn('size-[22px]', active ? 'text-sb-paper' : 'text-sb-ink/55')} />
        <Animated.View className="overflow-hidden" style={[{ width: labelWidth }, fade]}>
          <Text
            size="xs"
            numberOfLines={1}
            maxFontSizeMultiplier={1}
            className="font-sans-bold text-sb-paper"
            style={{ paddingLeft: TAB.label, width: labelWidth }}
          >
            {item.label}
          </Text>
        </Animated.View>
      </Pressable>
      {/* Счётчик — поверх пункта: внутри его обрезал бы overflow */}
      {item.badge ? (
        <View
          pointerEvents="none"
          className="bg-sb-blue border-sb-sheet absolute -top-1 left-7 h-[18px] min-w-[18px] items-center justify-center rounded-full border-2 px-1"
        >
          <Text maxFontSizeMultiplier={1} className="font-sans-bold text-[10px] leading-[12px] text-sb-paper tabular-nums">
            {item.badge > 99 ? '99+' : item.badge}
          </Text>
        </View>
      ) : null}
    </Animated.View>
  );
};
