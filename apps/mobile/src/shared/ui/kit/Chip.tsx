import type { ReactNode } from 'react';
import { ScrollView } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';

import { haptic } from '@/shared/lib/haptics';
import { cn } from '@/shared/lib/utils';

import { CHIP_HIT, chipClass, chipTextClass } from './chip-class';
import { Icon } from './Icon';
import { Label } from './label';
import { Pressable } from './Pressable';
import { Text, TextClassContext } from './Typography';

type ChipProps = {
  /** Задано — чип переключаемый */
  selected?: boolean;
  onPress?: () => void;
  icon?: LucideIcon;
  count?: number;
  children: ReactNode;
  disabled?: boolean;
  className?: string;
};

// Пилюля-фильтр
export const Chip = ({ selected, onPress, icon, count, children, disabled, className }: ChipProps) => (
  <TextClassContext.Provider value={chipTextClass(selected)}>
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      hitSlop={CHIP_HIT}
      onPress={() => {
        haptic.tap();
        onPress?.();
      }}
      className={cn(chipClass(selected), disabled && 'opacity-40', className)}
    >
      {icon ? <Icon as={icon} className="size-4 shrink-0" /> : null}
      <Label size="xs" className="font-sans-medium">
        {children}
      </Label>
      {count !== undefined ? (
        <Text size="2xs" className="opacity-55 tabular-nums">
          {count}
        </Text>
      ) : null}
    </Pressable>
  </TextClassContext.Provider>
);

/** Лента чипов, прокручивается вбок. Поля — по краям содержимого, чтобы чипы уезжали под край экрана */
export const ChipRow = ({ children, className }: { children: ReactNode; className?: string }) => (
  <ScrollView
    horizontal
    showsHorizontalScrollIndicator={false}
    keyboardShouldPersistTaps="handled"
    className={cn('grow-0', className)}
    contentContainerClassName="gap-2 px-inset py-1"
  >
    {children}
  </ScrollView>
);
