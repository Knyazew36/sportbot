import { ChevronDown, type LucideIcon } from 'lucide-react-native';

import { haptic } from '@/shared/lib/haptics';
import { cn } from '@/shared/lib/utils';

import { CHIP_HIT, chipClass, chipTextClass } from './chip-class';
import { Icon } from './Icon';
import { Pressable } from './Pressable';
import { Text, TextClassContext } from './Typography';

type FilterChipProps = {
  /** Название фильтра: «Мышцы» */
  label: string;
  /** Выбранное значение: показывается вместо названия, чип становится выбранным */
  value?: string;
  onPress: () => void;
  icon?: LucideIcon;
  disabled?: boolean;
  className?: string;
};

// Чип, открывающий шторку выбора
export const FilterChip = ({ label, value, onPress, icon, disabled, className }: FilterChipProps) => (
  <TextClassContext.Provider value={chipTextClass(Boolean(value))}>
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={value ? `${label}: ${value}` : label}
      disabled={disabled}
      hitSlop={CHIP_HIT}
      onPress={() => {
        haptic.tap();
        onPress();
      }}
      className={cn(chipClass(Boolean(value)), 'pr-3', disabled && 'opacity-40', className)}
    >
      {icon ? <Icon as={icon} className="size-4 shrink-0" /> : null}
      <Text size="xs" medium numberOfLines={1} className="max-w-48">
        {value || label}
      </Text>
      <Icon as={ChevronDown} className="size-4 shrink-0 opacity-55" />
    </Pressable>
  </TextClassContext.Provider>
);
