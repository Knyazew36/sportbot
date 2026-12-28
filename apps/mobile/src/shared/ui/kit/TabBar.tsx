import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated as NativeAnimated, useWindowDimensions, View } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';
import Animated, { type SharedValue, useAnimatedStyle, useDerivedValue, useSharedValue, withTiming } from 'react-native-reanimated';

import { CONTENT_MAX_WIDTH, GUTTER } from '@/shared/theme/tokens';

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
  /** Дробный индекс пейджера: с ним пилюля идёт за пальцем, не дожидаясь конца свайпа */
  position?: NativeAnimated.AnimatedInterpolation<number>;
  /** Контент под островом — его размывает стекло */
  target?: BlurTarget | null;
};

// Меню-остров: парит над контентом шириной в его колонку, подпись только у активного раздела.
// Пункты делят ширину поровну, активный шире на свою подпись. Пилюля и пункты считаются из одного
// перехода from → to с долей t: при свайпе долю задаёт пейджер, при тапе — анимация
export const TabBar = ({ items, activeIndex, onSelect, bottomInset, position, target }: TabBarProps) => {
  // Натуральные ширины подписей меряем невидимыми копиями: внутри свёрнутого пункта подпись обрезана
  const [widths, setWidths] = useState<Record<string, number>>({});
  // Раздел, под которым пилюля сейчас: при свайпе меняется на середине пути, раньше activeIndex
  const [shown, setShown] = useState(activeIndex);
  // До разметки берём ширину колонки из окна, чтобы пункты не прыгали на первом кадре
  const window = useWindowDimensions();
  const [measured, setMeasured] = useState(0);
  const rowWidth = measured || Math.min(window.width, CONTENT_MAX_WIDTH) - 2 * (GUTTER + TAB.border);
  // Сколько остаётся пунктам и открытой подписи после полей острова и зазоров
  const free = rowWidth - 2 * TAB.inset - (items.length - 1) * TAB.gap;
  const last = useRef(activeIndex);
  const lastIndex = items.length - 1;

  const from = useSharedValue(activeIndex);
  const to = useSharedValue(activeIndex);
  const t = useSharedValue(0);

  const move = useCallback(
    (raw: number) => {
      const value = Math.min(Math.max(raw, 0), lastIndex);
      const prev = last.current;
      if (value === prev) return;
      last.current = value;
      setShown(Math.round(value));

      // Скачок на целый раздел — это тап или «назад», а не кадр свайпа: едем анимацией
      if (Math.abs(value - prev) >= 0.99) {
        from.set(Math.round(prev));
        to.set(value);
        t.set(0);
        t.set(withTiming(1, SLIDE));
        return;
      }

      const start = Math.floor(value);
      from.set(start);
      to.set(Math.min(start + 1, lastIndex));
      t.set(value - start);
    },
    [lastIndex, from, to, t],
  );

  useEffect(() => {
    if (!position) return;
    const id = position.addListener(({ value }) => move(value));
    return () => position.removeListener(id);
  }, [position, move]);

  useEffect(() => {
    // Пейджер объявляет раздел выбранным ещё на доезде: там пилюлю ведёт position, сюда берём только скачки
    if (!position || Math.abs(activeIndex - last.current) >= 0.99) move(activeIndex);
  }, [activeIndex, position, move]);

  const labelWidths = items.map((item) => widths[item.key] ?? 0);

  const pill = useAnimatedStyle(() => {
    const start = labelWidths[from.value] ?? 0;
    const end = labelWidths[to.value] ?? 0;
    const label = start + (end - start) * t.value;
    const item = (free - label) / items.length;
    return {
      width: item + label,
      transform: [{ translateX: TAB.inset + (from.value + (to.value - from.value) * t.value) * (item + TAB.gap) }],
    };
  });

  return (
    <View
      pointerEvents="box-none"
      className="absolute inset-x-0 bottom-0 items-center"
      style={{ paddingTop: TAB.top, paddingBottom: tabBarBottom(bottomInset) }}
    >
      <View pointerEvents="none" className="absolute top-0 left-0 w-[600px] items-start opacity-0" aria-hidden>
        {/* Без привязки к вьюхе position не становится нативным узлом и слушатель молчит */}
        {position ? <NativeAnimated.View style={{ transform: [{ translateX: position }] }} /> : null}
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

      <View pointerEvents="box-none" className="px-gutter w-full" style={{ maxWidth: CONTENT_MAX_WIDTH }}>
        <Glass target={target} tone="bg-sb-sheet/90" className="border-sb-ink/10 overflow-hidden rounded-full border">
          <View
            accessibilityRole="tablist"
            className="flex-row"
            style={{ padding: TAB.inset, gap: TAB.gap }}
            onLayout={(e) => setMeasured(e.nativeEvent.layout.width)}
          >
            {items[activeIndex] ? (
              <Animated.View className="absolute left-0" style={[{ top: TAB.inset, height: TAB.height }, pill]}>
                <View className="bg-sb-ink flex-1 rounded-full" />
              </Animated.View>
            ) : null}
            {items.map((item, index) => (
              <Tab
                key={item.key}
                item={item}
                index={index}
                active={index === shown}
                from={from}
                to={to}
                t={t}
                free={free}
                labelWidths={labelWidths}
                onPress={() => onSelect(item.key)}
              />
            ))}
          </View>
        </Glass>
      </View>
    </View>
  );
};

type TabProps = {
  item: TabBarItem;
  index: number;
  active: boolean;
  from: SharedValue<number>;
  to: SharedValue<number>;
  t: SharedValue<number>;
  free: number;
  labelWidths: number[];
  onPress: () => void;
};

const Tab = ({ item, index, active, from, to, t, free, labelWidths, onPress }: TabProps) => {
  const labelWidth = labelWidths[index] ?? 0;
  // Свёрнутый пункт: то, что осталось от открытой сейчас подписи, поровну на всех
  const share = useDerivedValue(() => {
    const start = labelWidths[from.value] ?? 0;
    const end = labelWidths[to.value] ?? 0;
    return (free - start - (end - start) * t.value) / labelWidths.length;
  });
  const box = useAnimatedStyle(() => {
    const open = index === to.value ? (from.value === to.value ? 1 : t.value) : index === from.value ? 1 - t.value : 0;
    return { width: share.value + labelWidth * open };
  });
  // Подпись раскрывается вместе с пунктом: свёрнутый значок так остаётся по центру
  const reveal = useAnimatedStyle(() => {
    const open = index === to.value ? (from.value === to.value ? 1 : t.value) : index === from.value ? 1 - t.value : 0;
    return { width: labelWidth * open };
  });
  // Значок всегда на одном расстоянии от левого края пункта — счётчик держится за него
  const badge = useAnimatedStyle(() => ({ left: (share.value - TAB.item) / 2 + 28 }));
  // Цвет значка идёт за пилюлей, а не за выбором: перекрашенный сразу, он пропадал на тёмном фоне до её приезда
  const lit = useAnimatedStyle(() => {
    const pill = from.value + (to.value - from.value) * t.value;
    return { opacity: Math.max(0, 1 - Math.abs(pill - index)) };
  });
  const dim = useAnimatedStyle(() => {
    const pill = from.value + (to.value - from.value) * t.value;
    return { opacity: Math.min(1, Math.abs(pill - index)) };
  });
  // Подпись гаснет быстрее, чем сужается пункт, — до того, как её обрежет
  const fade = useAnimatedStyle(() => {
    if (index === to.value) return { opacity: from.value === to.value ? 1 : t.value };
    return { opacity: index === from.value ? Math.max(0, 1 - 2.5 * t.value) : 0 };
  });

  return (
    <Animated.View style={box}>
      <Pressable
        accessibilityRole="tab"
        accessibilityState={{ selected: active }}
        accessibilityLabel={item.badge ? `${item.label}, ждут: ${item.badge}` : item.label}
        // Без сжатия: отклик — сама пилюля, вместе с ним выходило две анимации подряд
        unstable_pressDelay={0}
        onPress={onPress}
        className="flex-row items-center justify-center overflow-hidden rounded-full"
        style={{ height: TAB.height }}
      >
        <View className="size-[22px]">
          <Animated.View className="absolute" style={dim}>
            <Icon as={item.icon} strokeWidth={1.8} className="text-sb-ink/55 size-[22px]" />
          </Animated.View>
          <Animated.View className="absolute" style={lit}>
            <Icon as={item.icon} strokeWidth={2.2} className="text-sb-paper size-[22px]" />
          </Animated.View>
        </View>
        <Animated.View className="overflow-hidden" style={[reveal, fade]}>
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
        <Animated.View pointerEvents="none" className="absolute -top-1" style={badge}>
          <View className="bg-sb-blue border-sb-sheet h-[18px] min-w-[18px] items-center justify-center rounded-full border-2 px-1">
            <Text maxFontSizeMultiplier={1} className="font-sans-bold text-[10px] leading-[12px] text-sb-paper tabular-nums">
              {item.badge > 99 ? '99+' : item.badge}
            </Text>
          </View>
        </Animated.View>
      ) : null}
    </Animated.View>
  );
};
