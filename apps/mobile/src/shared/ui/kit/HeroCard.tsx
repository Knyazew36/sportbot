import type { ReactNode } from 'react';
import { View, type ViewProps } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';
import Animated, { FadeInDown, ReduceMotion } from 'react-native-reanimated';

import { haptic } from '@/shared/lib/haptics';
import { cn } from '@/shared/lib/utils';

import { HERO_TONE, HeroToneContext, useHeroColors, type HeroTone } from './hero-tone';
import { Icon } from './Icon';
import { PRESS } from './press';
import { Pressable } from './Pressable';
import { Poster, Text, TextClassContext, Unit } from './Typography';

type HeroCardProps = ViewProps & { tone: HeroTone; className?: string };

// Карточка дня. Цвет — это состояние дня: синий «по плану», мятный «идёт», чернила «закрыто»,
// бумага — спокойные состояния
export const HeroCard = ({ tone, className, ...props }: HeroCardProps) => {
  const colors = HERO_TONE[tone];
  return (
    <HeroToneContext.Provider value={colors}>
      <TextClassContext.Provider value={colors.text}>
        <Animated.View entering={FadeInDown.duration(300).reduceMotion(ReduceMotion.System)}>
          <View {...props} className={cn('rounded-hero gap-5 p-5', colors.card, className)} />
        </Animated.View>
      </TextClassContext.Provider>
    </HeroToneContext.Provider>
  );
};

/** Подпись-пилюля на карточке: очередь, «3 из 6» */
export const HeroChip = ({ children, className }: { children: ReactNode; className?: string }) => {
  const { fill } = useHeroColors();
  return (
    <View className={cn('self-start rounded-full px-3 py-1.5', fill, className)}>
      <Text size="xs" medium>
        {children}
      </Text>
    </View>
  );
};

type HeroIconButtonProps = {
  icon: LucideIcon;
  accessibilityLabel: string;
  onPress?: () => void;
  disabled?: boolean;
  className?: string;
};

/** Редкое действие в углу карточки: заметно, но не спорит с главной клавишей */
export const HeroIconButton = ({ icon, accessibilityLabel, onPress, disabled, className }: HeroIconButtonProps) => {
  const { fill } = useHeroColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      disabled={disabled}
      hitSlop={4}
      onPress={() => {
        haptic.tap();
        onPress?.();
      }}
      className={cn('size-10 shrink-0 items-center justify-center rounded-full', fill, PRESS, disabled && 'opacity-40', className)}
    >
      <Icon as={icon} className="size-[18px]" />
    </Pressable>
  );
};

/** Ряд цифр итога на карточке, колонки поровну */
export const HeroStats = ({ children, className }: { children: ReactNode; className?: string }) => (
  <View className={cn('flex-row items-stretch gap-2', className)}>{children}</View>
);

type HeroStatProps = {
  value: ReactNode;
  unit?: string;
  label: string;
  /** Длинное слово вместо цифры: мелко и с переносом, а не ужатое в одну строку */
  wrap?: boolean;
  className?: string;
};

/** Одна цифра итога: крупно значение, под ним подпись */
export const HeroStat = ({ value, unit, label, wrap, className }: HeroStatProps) => {
  const { soft } = useHeroColors();
  return (
    <View className={cn('rounded-inner min-w-0 flex-1 justify-end gap-2 p-3', soft, className)}>
      <Poster
        size={wrap ? 'xs' : 'md'}
        fit={!wrap}
        // Колонка узкая: при крупном системном шрифте слово рвалось бы посередине слога
        maxFontSizeMultiplier={wrap ? 1.1 : undefined}
        android_hyphenationFrequency={wrap ? 'normal' : undefined}
        className="self-stretch"
      >
        {value}
        {unit ? <Unit>{` ${unit}`}</Unit> : null}
      </Poster>
      <Text size="2xs" className="opacity-60">
        {label}
      </Text>
    </View>
  );
};

/** Факты о тренировке строкой с иконками: читаются взглядом, без таблицы */
export const HeroFacts = ({ items, className }: { items: { icon: LucideIcon; text: string }[]; className?: string }) => (
  <View className={cn('flex-row flex-wrap gap-x-4 gap-y-2', className)}>
    {items.map((item) => (
      <View key={item.text} className="flex-row items-center gap-1.5">
        <Icon as={item.icon} className="size-4 opacity-70" />
        <Text size="sm" medium>
          {item.text}
        </Text>
      </View>
    ))}
  </View>
);
