import type { ReactNode } from 'react';
import { ActivityIndicator, Linking } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';

import { cn } from '@/shared/lib/utils';

import { Icon } from './Icon';
import { Label } from './label';
import { PRESS } from './press';
import { Pressable } from './Pressable';
import { SOFT_SIZE, SOFT_VARIANT, type SoftSize, type SoftVariant } from './soft-button';
import { pressTarget, type PressTarget } from './to';
import { TextClassContext } from './Typography';

export type SoftButtonProps = PressTarget & {
  variant?: SoftVariant;
  /** Свои цвета вместо варианта: кнопка на цветной карточке берёт её чернила, а не чернила экрана */
  tone?: { box: string; text: string; spinner?: string };
  size?: SoftSize;
  /** Иконка перед подписью; у size="icon" — единственное содержимое */
  icon?: LucideIcon;
  iconRight?: LucideIcon;
  disabled?: boolean;
  loading?: boolean;
  /** Переключаемая кнопка («спасибо»): нажатое состояние */
  pressed?: boolean;
  className?: string;
  accessibilityLabel?: string;
  children?: ReactNode;
};

// Второстепенные действия без тени. По ширине родителя в столбце; в строке — по содержимому
export const SoftButton = ({
  variant = 'outline',
  tone,
  size = 'md',
  icon,
  iconRight,
  disabled,
  loading,
  pressed,
  to,
  onPress,
  className,
  accessibilityLabel,
  children,
}: SoftButtonProps) => {
  const colors: { box: string; text: string; spinner?: string } = tone ?? SOFT_VARIANT[variant];
  const box = SOFT_SIZE[size];

  return (
    <TextClassContext.Provider value={cn(colors.text, box.text)}>
      <Pressable
        accessibilityRole={to ? 'link' : 'button'}
        accessibilityLabel={accessibilityLabel}
        accessibilityState={{ disabled: disabled || loading, busy: loading, selected: pressed }}
        disabled={disabled || loading}
        hitSlop={box.hit}
        onPress={pressTarget({ to, onPress })}
        className={cn(
          'flex-row items-center justify-center gap-2',
          box.box,
          colors.box,
          pressed && variant === 'gold' && 'bg-sb-gold-tint',
          PRESS,
          disabled && 'opacity-40',
          className,
        )}
      >
        {loading ? (
          <ActivityIndicator size="small" colorClassName={colors.spinner ?? 'accent-sb-ink'} />
        ) : icon ? (
          <Icon as={icon} strokeWidth={box.stroke} className="size-[18px]" />
        ) : null}
        <Label className={cn('shrink text-center', box.text)}>{children}</Label>
        {iconRight ? <Icon as={iconRight} strokeWidth={box.stroke} className="size-[18px]" /> : null}
      </Pressable>
    </TextClassContext.Provider>
  );
};

/** Переход с видом второстепенной кнопки */
export const SoftLink = (props: SoftButtonProps) => <SoftButton {...props} />;

/** Внешний адрес с видом второстепенной кнопки */
export const SoftExternalLink = ({ href, ...props }: Omit<SoftButtonProps, 'to'> & { href: string }) => (
  <SoftButton {...props} onPress={() => void Linking.openURL(href)} />
);
