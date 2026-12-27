import type { ReactNode } from 'react';
import { View } from 'react-native';
import { CloudOff, type LucideIcon } from 'lucide-react-native';

import { cn } from '@/shared/lib/utils';

import { SkeletonTile } from './Skeleton';
import { SoftEmpty } from './SoftEmpty';

type SoftScreenStateProps = {
  state: 'loading' | 'empty' | 'error';
  title?: string;
  description?: ReactNode;
  /** «Повторить» для ошибки, подсказка-действие для пустого списка */
  action?: ReactNode;
  /** Иконка ошибки */
  icon?: LucideIcon;
  /** Сколько плиток-скелетов показать при загрузке */
  rows?: number;
  className?: string;
};

// Три состояния списка и экрана данных (ScreenState фронта)
export const SoftScreenState = ({ state, title, description, action, icon, rows = 4, className }: SoftScreenStateProps) => {
  if (state === 'loading') {
    return (
      <View accessibilityLabel="Загрузка" accessibilityState={{ busy: true }} className={cn('gap-2', className)}>
        {Array.from({ length: rows }, (_, i) => (
          <SkeletonTile key={i} className="h-20" />
        ))}
      </View>
    );
  }

  if (state === 'empty') {
    return (
      <SoftEmpty
        title={title ?? 'Пока пусто'}
        description={description ?? 'Здесь появятся записи.'}
        action={action}
        className={className}
      />
    );
  }

  return (
    <SoftEmpty
      tone="error"
      icon={icon ?? CloudOff}
      title={title ?? 'Нет связи'}
      description={description ?? 'Не получилось загрузить. Проверь интернет и попробуй ещё раз.'}
      action={action}
      className={className}
    />
  );
};
