import type { ReactNode } from 'react';
import { ActivityIndicator, Linking, View } from 'react-native';
import { Play, type LucideIcon } from 'lucide-react-native';

import { cn } from '@/shared/lib/utils';

import { FilledIcon } from './FilledIcon';
import { Icon } from './Icon';
import { KEY_SIZE, KEY_TONE, type KeySize, type KeyTone } from './key-button';
import { PRESS } from './press';
import { Pressable } from './Pressable';
import { pressTarget, type PressTarget } from './to';
import { TextClassContext, Title } from './Typography';

type KeyProps = {
  tone?: KeyTone;
  /** xl — экран тренировки: цель под большой палец; xxl — подход и отдых на весь экран */
  size?: KeySize;
  icon?: LucideIcon;
  /** Оставлен для переноса разметки: в мобилке клавиша всегда плоская */
  flat?: boolean;
  disabled?: boolean;
  loading?: boolean;
  className?: string;
  accessibilityLabel?: string;
  children: ReactNode;
};

// Главная клавиша экрана — одна на экран: плитка-знак слева и подпись
export const KeyButton = ({
  tone = 'mint',
  size = 'lg',
  icon = Play,
  disabled,
  loading,
  to,
  onPress,
  className,
  accessibilityLabel,
  children,
}: KeyProps & PressTarget) => {
  const colors = KEY_TONE[tone];
  const box = KEY_SIZE[size];

  return (
    <TextClassContext.Provider value={colors.text}>
      <Pressable
        accessibilityRole={to ? 'link' : 'button'}
        accessibilityLabel={accessibilityLabel}
        accessibilityState={{ disabled: disabled || loading, busy: loading }}
        disabled={disabled || loading}
        onPress={pressTarget({ to, onPress })}
        className={cn(
          'rounded-key self-stretch flex-row items-center gap-3 py-2 pr-5 pl-2',
          box.key,
          colors.key,
          PRESS,
          disabled && 'opacity-40',
          className,
        )}
      >
        <View className={cn('rounded-key-cap shrink-0 items-center justify-center', box.cap, colors.cap)}>
          {loading ? (
            <ActivityIndicator size="small" colorClassName={colors.spinner ?? 'accent-mint'} />
          ) : icon === Play ? (
            // «Старт» залитый, как в логотипе; остальные иконки — обычным контуром
            <FilledIcon as={Play} className={cn('ml-0.5', box.icon, colors.capIcon)} />
          ) : (
            <Icon as={icon} strokeWidth={2.5} className={cn(box.icon, colors.capIcon)} />
          )}
        </View>
        <Title size={box.title} className="min-w-0 flex-1">
          {children}
        </Title>
      </Pressable>
    </TextClassContext.Provider>
  );
};

/** Та же клавиша, когда главное действие — переход */
export const KeyLink = (props: KeyProps & PressTarget) => <KeyButton {...props} />;

/** Клавиша на внешний адрес */
export const KeyExternalLink = ({ href, ...props }: KeyProps & { href: string }) => (
  <KeyButton {...props} onPress={() => void Linking.openURL(href)} />
);
