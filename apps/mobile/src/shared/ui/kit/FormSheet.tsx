import { Children, Fragment, useState, type ReactNode } from 'react';
import { View, type TextInputProps } from 'react-native';
import { Eye, EyeOff } from 'lucide-react-native';

import { cn } from '@/shared/lib/utils';

import { ErrorText } from './ErrorText';
import { Icon } from './Icon';
import { KitTextInput } from './KitTextInput';
import { Pressable } from './Pressable';
import { Eyebrow } from './Typography';

// Расчерченный бланк: поля одним блоком в общей рамке с жёсткой тенью, между строками — линейка.
// Заметно компактнее стопки отдельных инпутов: форма входа влезает в экран без прокрутки
export const FormSheet = ({ children }: { children: ReactNode }) => (
  <View className="mr-1 mb-1">
    <View className="bg-sb-ink absolute inset-0 translate-x-1 translate-y-1" />
    <View className="border-foreground bg-background border-[1.5px]">
      {Children.toArray(children).map((child, i) => (
        <Fragment key={i}>
          {i > 0 && <View className="bg-foreground h-[1.5px]" />}
          {child}
        </Fragment>
      ))}
    </View>
  </View>
);

/** Несколько ячеек в одну строку бланка */
export const FormRow = ({ children }: { children: ReactNode }) => (
  <View className="flex-row">
    {Children.toArray(children).map((child, i) => (
      <Fragment key={i}>
        {i > 0 && <View className="bg-foreground w-[1.5px]" />}
        <View className="min-w-0 flex-1">{child}</View>
      </Fragment>
    ))}
  </View>
);

type FormCellProps = TextInputProps & {
  label: string;
  /** Ошибка поля из react-hook-form: formState.errors.<name> */
  error?: { message?: string };
};

// Ячейка бланка: подпись внутри, ввод без своей рамки. Фокус и ошибка — полосой слева
export const FormCell = ({ label, error, secureTextEntry, onFocus, onBlur, ...props }: FormCellProps) => {
  const [focused, setFocused] = useState(false);
  const [shown, setShown] = useState(false);

  return (
    <View className={cn('grow px-3.5 pt-2.5 pb-2', focused && 'bg-card')}>
      {(focused || error) && (
        <View className={cn('absolute top-0 bottom-0 left-0 w-1', error ? 'bg-destructive' : 'bg-primary')} />
      )}
      <Eyebrow size="sm" tone={error ? 'danger' : focused ? 'primary' : 'muted'}>
        {label}
      </Eyebrow>
      <View className="flex-row items-center">
        <KitTextInput
          {...props}
          accessibilityLabel={label}
          secureTextEntry={secureTextEntry && !shown}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          className="text-foreground font-sans h-8 min-w-0 flex-1 p-0 text-[17px]"
        />
        {secureTextEntry ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={shown ? 'Скрыть пароль' : 'Показать пароль'}
            hitSlop={12}
            onPress={() => setShown((v) => !v)}
          >
            <Icon as={shown ? EyeOff : Eye} className="text-muted-foreground size-5" />
          </Pressable>
        ) : null}
      </View>
      <ErrorText errors={error} />
    </View>
  );
};
