import { View } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';

import { haptic } from '@/shared/lib/haptics';
import { chunk, cn } from '@/shared/lib/utils';

import { CHIP_HIT, chipClass, chipTextClass } from './chip-class';
import { Icon } from './Icon';
import { Pressable } from './Pressable';
import { Text, TextClassContext } from './Typography';

type Option<T> = { value: T; label: string; icon?: LucideIcon };

type MultiChoiceProps<T extends string | number> = {
  options: Option<T>[];
  value: T[];
  onChange: (value: T[]) => void;
  accessibilityLabel: string;
  /** Задано — плитки равными колонками, иначе чипы в строку с переносом */
  columns?: number;
};

// Выбор нескольких вариантов: дни недели, инвентарь, теги
export const MultiChoice = <T extends string | number>({
  options,
  value,
  onChange,
  accessibilityLabel,
  columns,
}: MultiChoiceProps<T>) => {
  const item = ({ value: key, label, icon }: Option<T>) => {
    const selected = value.includes(key);
    return (
      <TextClassContext.Provider key={key} value={chipTextClass(selected)}>
        <Pressable
          accessibilityRole="checkbox"
          accessibilityState={{ checked: selected }}
          hitSlop={columns ? 0 : CHIP_HIT}
          onPress={() => {
            haptic.tap();
            onChange(selected ? value.filter((v) => v !== key) : [...value, key]);
          }}
          // В колонке длинная подпись переносится, а не распирает сетку
          className={cn(chipClass(selected), columns && 'rounded-inner min-h-11 min-w-0 flex-1 px-1 py-2')}
        >
          {icon ? <Icon as={icon} className="size-4 shrink-0" /> : null}
          <Text size="sm" medium className="shrink text-center">
            {label}
          </Text>
        </Pressable>
      </TextClassContext.Provider>
    );
  };

  if (!columns) {
    return (
      <View accessibilityLabel={accessibilityLabel} className="flex-row flex-wrap gap-2">
        {options.map(item)}
      </View>
    );
  }

  return (
    <View accessibilityLabel={accessibilityLabel} className="gap-2">
      {chunk(options, columns).map((row, i) => (
        <View key={i} className="flex-row items-stretch gap-2">
          {row.map(item)}
          {Array.from({ length: columns - row.length }, (_, j) => (
            <View key={`empty${j}`} className="flex-1" />
          ))}
        </View>
      ))}
    </View>
  );
};
