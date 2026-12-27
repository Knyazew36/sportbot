import type { ReactNode } from 'react';
import { View } from 'react-native';

import { cn } from '@/shared/lib/utils';

import { Pressable } from './Pressable';
import { pressTarget, type PressTarget } from './to';
import { Text, Title } from './Typography';

type SectionHeadProps = {
  title: string;
  /** Приглушённое пояснение справа; с действием не показывается */
  aside?: ReactNode;
  /** Действие справа: переход (to) или кнопка (onPress) */
  action?: PressTarget & { label: string };
  className?: string;
};

// Заголовок секции ленты с необязательным «показать всё»
export const SectionHead = ({ title, aside, action, className }: SectionHeadProps) => (
  <View className={cn('flex-row items-baseline justify-between gap-3 px-5', className)}>
    <Title size="lg" accessibilityRole="header" className="min-w-0 flex-1 text-sb-ink">
      {title}
    </Title>
    {!action && aside ? (
      <Text size="xs" className="shrink text-right text-sb-ink/55">
        {aside}
      </Text>
    ) : null}
    {action ? (
      <Pressable accessibilityRole="button" hitSlop={14} onPress={pressTarget(action)} className="shrink-0 active:opacity-60">
        <Text size="sm" medium className="text-sb-blue">
          {action.label}
        </Text>
      </Pressable>
    ) : null}
  </View>
);
