import type { ReactNode } from 'react';
import { View } from 'react-native';

import { cn } from '@/shared/lib/utils';

import { Label } from './label';
import { Text, Title } from './Typography';

type ScreenTitleProps = {
  title: ReactNode;
  /** Строка над заголовком */
  lead?: ReactNode;
  /** Пояснение под заголовком */
  description?: ReactNode;
  /** Кнопка справа */
  action?: ReactNode;
  className?: string;
};

// Крупный заголовок экрана обычным регистром
export const ScreenTitle = ({ title, lead, description, action, className }: ScreenTitleProps) => (
  <View className={cn('px-inset flex-row items-start justify-between gap-3', className)}>
    <View className="min-w-0 flex-1 gap-1.5">
      {lead ? (
        <Text size="sm" className="text-sb-ink/55">
          {lead}
        </Text>
      ) : null}
      <Title size="3xl" accessibilityRole="header" className="text-sb-ink">
        {title}
      </Title>
      <Label className="text-sb-ink/70">{description}</Label>
    </View>
    {action ? <View className="shrink-0">{action}</View> : null}
  </View>
);
