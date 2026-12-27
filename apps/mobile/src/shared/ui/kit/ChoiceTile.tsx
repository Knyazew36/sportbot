import { Children, type ReactNode } from 'react';
import { View } from 'react-native';
import { Check, type LucideIcon } from 'lucide-react-native';

import { haptic } from '@/shared/lib/haptics';
import { chunk, cn } from '@/shared/lib/utils';

import { ChoiceColumnsContext, useChoiceColumns } from './choice-columns';
import { Icon } from './Icon';
import { PRESS } from './press';
import { Pressable } from './Pressable';
import { Text, TextClassContext, Title } from './Typography';

type ChoiceGroupProps = {
  accessibilityLabel: string;
  columns?: 1 | 2;
  /** Плитки ChoiceTile */
  children: ReactNode;
  className?: string;
};

// Набор вариантов с выбором одного
export const ChoiceGroup = ({ columns = 1, children, className, accessibilityLabel }: ChoiceGroupProps) => (
  <ChoiceColumnsContext.Provider value={columns}>
    <View accessibilityRole="radiogroup" accessibilityLabel={accessibilityLabel} className={cn('gap-2', className)}>
      {columns === 1
        ? children
        : chunk(Children.toArray(children), 2).map((row, i) => (
            <View key={i} className="flex-row items-stretch gap-2">
              {row.map((child, j) => (
                <View key={j} className="min-w-0 flex-1">
                  {child}
                </View>
              ))}
              {row.length === 1 ? <View className="flex-1" /> : null}
            </View>
          ))}
    </View>
  </ChoiceColumnsContext.Provider>
);

type ChoiceTileProps = {
  selected: boolean;
  onSelect: () => void;
  /** Строка или крупное число */
  title: ReactNode;
  description?: string;
  icon?: LucideIcon;
  /** Свой знак слева: буква комплекса, картинка */
  lead?: ReactNode;
  trail?: ReactNode;
  disabled?: boolean;
  className?: string;
};

// Вариант ответа или выбора
export const ChoiceTile = ({ selected, onSelect, title, description, icon, lead, trail, disabled, className }: ChoiceTileProps) => {
  const stacked = useChoiceColumns() === 2;

  return (
    <TextClassContext.Provider value="text-sb-ink">
      <Pressable
        accessibilityRole="radio"
        accessibilityState={{ checked: selected, disabled }}
        disabled={disabled}
        onPress={() => {
          haptic.tap();
          onSelect();
        }}
        className={cn(
          'rounded-tile bg-sb-sheet min-h-16 grow gap-3 border-2 px-4 py-3',
          stacked ? 'items-start justify-end' : 'flex-row items-center',
          selected ? 'border-sb-ink' : 'border-transparent',
          PRESS,
          disabled && 'opacity-40',
          className,
        )}
      >
        {lead ??
          (icon ? (
            <View className="bg-sb-ink/6 size-10 shrink-0 items-center justify-center rounded-full">
              <Icon as={icon} className="size-[18px]" />
            </View>
          ) : null)}
        <View className={cn('min-w-0 gap-1', stacked ? 'self-stretch' : 'flex-1')}>
          {typeof title === 'string' || typeof title === 'number' ? <Title size="sm">{title}</Title> : title}
          {description ? (
            <Text size="xs" className="text-sb-ink/55">
              {description}
            </Text>
          ) : null}
        </View>
        {trail}
        {/* Место под галочку занято всегда: выбор не сдвигает текст */}
        <View
          className={cn(
            'bg-sb-ink size-6 shrink-0 items-center justify-center rounded-full',
            stacked && 'absolute top-3 right-3',
            !selected && 'opacity-0',
          )}
        >
          <Icon as={Check} strokeWidth={3} className="size-4 text-sb-paper" />
        </View>
      </Pressable>
    </TextClassContext.Provider>
  );
};
