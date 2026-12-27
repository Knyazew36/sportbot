import { useState, type Ref } from 'react';
import { View, type TextInputProps } from 'react-native';

import { cn } from '@/shared/lib/utils';

import type { InputRef } from './KitTextInput';
import { KitTextInput } from './KitTextInput';
import { softFieldClass } from './soft-field';
import { Text } from './Typography';

type SoftBoxInputProps = TextInputProps & {
  label: string;
  className?: string;
  /** Крупная цифра 40px — ввод подхода */
  large?: boolean;
  invalid?: boolean;
  ref?: Ref<InputRef>;
};

// Числовое поле с подписью внутри плитки (BoxInput фронта): вес, повторы, вес тела
export const SoftBoxInput = ({ label, className, large, invalid, onFocus, onBlur, ...props }: SoftBoxInputProps) => {
  const [focused, setFocused] = useState(false);

  return (
    <View
      className={cn(
        softFieldClass,
        'min-h-14 min-w-0 justify-center px-3.5 py-1',
        invalid ? 'border-sb-danger' : focused ? 'border-sb-blue' : 'border-transparent',
        className,
      )}
    >
      <Text size="2xs" numberOfLines={1} className="text-sb-ink/55">
        {label}
      </Text>
      {/* Число всегда вводится заново: автозаполнение и подсказки клавиатуры только мешают */}
      <KitTextInput
        keyboardType="decimal-pad"
        autoComplete="off"
        autoCorrect={false}
        spellCheck={false}
        placeholderTextColorClassName="accent-sb-ink/20"
        accessibilityLabel={label}
        textAlignVertical="center"
        style={{ includeFontPadding: false }}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        {...props}
        className={cn('font-display text-sb-ink w-full p-0', large ? 'h-14 text-[40px] leading-[56px]' : 'h-9 text-[28px] leading-[36px]')}
      />
    </View>
  );
};
