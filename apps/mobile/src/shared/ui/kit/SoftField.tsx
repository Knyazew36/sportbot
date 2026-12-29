import { useContext, useState, type ReactNode, type Ref } from 'react';
import { View, type TextInputProps } from 'react-native';

import { cn } from '@/shared/lib/utils';

import type { InputRef } from './KitTextInput';
import { KitTextInput } from './KitTextInput';
import { softControlClass, SoftFieldContext, softFieldClass } from './soft-field';
import { Text, TextClassContext } from './Typography';

type SoftInputProps = TextInputProps & {
  /** Значок слева: лупа */
  lead?: ReactNode;
  /** Справа: очистка, единица измерения */
  trail?: ReactNode;
  invalid?: boolean;
  /** Обёртка поля */
  className?: string;
  ref?: Ref<InputRef>;
};

// Однострочное поле. С react-hook-form — через Controller: value, onChangeText, onBlur.
// Значки lead и trail — <Icon>, цвет и размер берут отсюда
export const SoftInput = ({ lead, trail, invalid, className, editable, multiline, onFocus, onBlur, ref, ...props }: SoftInputProps) => {
  const field = useContext(SoftFieldContext);
  const [focused, setFocused] = useState(false);
  const wrong = invalid || field.invalid;

  return (
    <View
      className={cn(
        softFieldClass,
        'flex-row items-center',
        multiline ? 'min-h-28 items-stretch' : 'h-14',
        wrong ? 'border-sb-danger' : focused ? 'border-sb-blue' : 'border-transparent',
        editable === false && 'opacity-40',
        className,
      )}
    >
      {lead ? (
        <TextClassContext.Provider value="text-sb-ink/55 size-[18px]">
          <View className="shrink-0 pl-4">{lead}</View>
        </TextClassContext.Provider>
      ) : null}
      <KitTextInput
        ref={ref}
        accessibilityLabel={field.label}
        aria-invalid={wrong || undefined}
        placeholderTextColorClassName="accent-sb-ink/35"
        editable={editable}
        multiline={multiline}
        textAlignVertical={multiline ? 'top' : 'center'}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        {...props}
        className={cn(softControlClass, 'min-w-0 flex-1 py-0', multiline ? 'py-3' : 'h-full leading-5', Boolean(lead) && 'pl-3')}
      />
      {trail ? (
        <TextClassContext.Provider value="text-sb-ink/55 size-[18px]">
          <View className="shrink-0 pr-2.5">{trail}</View>
        </TextClassContext.Provider>
      ) : null}
    </View>
  );
};

/** Многострочное поле */
export const SoftTextarea = (props: Omit<SoftInputProps, 'multiline'>) => <SoftInput {...props} multiline />;

/** Подпись над полем обычным регистром */
export const SoftLabel = ({ children, className }: { children: ReactNode; className?: string }) => (
  <Text size="sm" medium className={cn('px-1 text-sb-ink', className)}>
    {children}
  </Text>
);

type SoftFieldBoxProps = {
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
  className?: string;
};

// Подпись, поле и подсказка или ошибка под ним; SoftInput внутри берёт подпись и ошибку сам
export const SoftFieldBox = ({ label, hint, error, children, className }: SoftFieldBoxProps) => {
  const note = error || hint;
  return (
    <View className={cn('gap-2', className)}>
      <SoftLabel>{label}</SoftLabel>
      <SoftFieldContext.Provider value={{ label, invalid: Boolean(error) }}>{children}</SoftFieldContext.Provider>
      {note ? (
        <Text size="xs" accessibilityRole={error ? 'alert' : undefined} className={cn('px-1', error ? 'text-sb-danger' : 'text-sb-ink/55')}>
          {note}
        </Text>
      ) : null}
    </View>
  );
};
