import type { ReactNode } from 'react';
import { View } from 'react-native';
import { Inbox, TriangleAlert, type LucideIcon } from 'lucide-react-native';

import { cn } from '@/shared/lib/utils';

import { ButtonBlockContext } from './button-block';
import { Icon } from './Icon';
import { Label } from './label';
import { Title } from './Typography';

type SoftEmptyProps = {
  icon?: LucideIcon;
  title: string;
  description?: ReactNode;
  /** Кнопки */
  action?: ReactNode;
  tone?: 'empty' | 'error';
  className?: string;
};

// Пустое состояние и ошибка
export const SoftEmpty = ({ icon, title, description, action, tone = 'empty', className }: SoftEmptyProps) => {
  const error = tone === 'error';
  return (
    <View accessibilityRole={error ? 'alert' : undefined} className={cn('px-inset items-center gap-4 py-8', className)}>
      <View className={cn('size-14 items-center justify-center rounded-full', error ? 'bg-sb-danger/10' : 'bg-sb-ink/6')}>
        <Icon as={icon ?? (error ? TriangleAlert : Inbox)} className={cn('size-6', error ? 'text-sb-danger' : 'text-sb-ink')} />
      </View>
      <View className="items-center gap-2">
        <Title size="lg" accessibilityRole="header" className="text-center text-sb-ink">
          {title}
        </Title>
        <Label size="sm" className="max-w-80 text-center text-sb-ink/55">
          {description}
        </Label>
      </View>
      {action ? (
        // Старые Button внутри тоже встают во всю ширину
        <ButtonBlockContext.Provider value>
          <View className="w-full max-w-80 gap-2">{action}</View>
        </ButtonBlockContext.Provider>
      ) : null}
    </View>
  );
};
