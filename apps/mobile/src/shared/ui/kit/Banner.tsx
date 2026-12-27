import type { ReactNode } from 'react';
import { Linking, View } from 'react-native';
import { X, type LucideIcon } from 'lucide-react-native';

import { haptic } from '@/shared/lib/haptics';
import { cn } from '@/shared/lib/utils';

import { Icon } from './Icon';
import { PRESS } from './press';
import { Pressable } from './Pressable';
import { pressTarget, type PressTarget } from './to';
import { Text, TextClassContext } from './Typography';

// Жёлтый не бывает фоном: предупреждение — чернильная плашка с жёлтым знаком
const TONE = {
  info: { box: 'bg-sb-tint', text: 'text-sb-ink', action: 'bg-sb-ink/15' },
  warn: { box: 'bg-sb-ink', text: 'text-sb-paper', action: 'bg-sb-paper/15' },
  success: { box: 'bg-mint', text: 'text-black', action: 'bg-black/15' },
  danger: { box: 'bg-sb-danger/10', text: 'text-sb-danger', action: 'bg-sb-danger/15' },
} as const;

type BannerAction = PressTarget & {
  label: string;
  /** Внешняя ссылка */
  href?: string;
  disabled?: boolean;
};

type BannerProps = {
  tone?: keyof typeof TONE;
  icon?: LucideIcon;
  children: ReactNode;
  action?: BannerAction;
  onDismiss?: () => void;
  className?: string;
};

// Узкая плашка статуса или разрешения над содержимым
export const Banner = ({ tone = 'info', icon, children, action, onDismiss, className }: BannerProps) => {
  const colors = TONE[tone];

  return (
    <TextClassContext.Provider value={colors.text}>
      <View
        accessibilityRole={tone === 'danger' ? 'alert' : undefined}
        className={cn('rounded-tile flex-row items-center gap-3 px-4 py-3', colors.box, className)}
      >
        {/* На чернильной плашке жёлтый знак сидит в чёрном круге: в тёмной теме плашка кремовая, и жёлтый на ней пропадает */}
        {tone === 'warn' ? (
          <View className="size-7 shrink-0 items-center justify-center rounded-full bg-[#0a0a0a]">
            {icon ? <Icon as={icon} className="size-4 text-voltage" /> : <View className="bg-voltage size-2 rounded-full" />}
          </View>
        ) : icon ? (
          <Icon as={icon} className={cn('size-[18px] shrink-0', tone === 'info' && 'text-sb-blue')} />
        ) : null}
        <Text size="xs" medium className="min-w-0 flex-1">
          {children}
        </Text>
        {action ? (
          <Pressable
            accessibilityRole="button"
            disabled={action.disabled}
            hitSlop={4}
            onPress={action.href ? () => void Linking.openURL(action.href!) : pressTarget(action)}
            className={cn('min-h-9 shrink-0 justify-center rounded-full px-3.5', colors.action, PRESS, action.disabled && 'opacity-40')}
          >
            <Text size="xs" className="font-sans-bold">
              {action.label}
            </Text>
          </Pressable>
        ) : null}
        {onDismiss ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Скрыть"
            hitSlop={4}
            onPress={() => {
              haptic.tap();
              onDismiss();
            }}
            className={cn('-mr-2 size-9 shrink-0 items-center justify-center rounded-full', PRESS)}
          >
            <Icon as={X} className="size-4" />
          </Pressable>
        ) : null}
      </View>
    </TextClassContext.Provider>
  );
};
