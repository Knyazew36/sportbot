import type { ReactNode } from 'react';
import { View } from 'react-native';

import { cn } from '@/shared/lib/utils';

import { Title } from './Typography';

type SheetSectionProps = {
  title?: string;
  children: ReactNode;
  className?: string;
};

// Блок внутри шторки. Поле от края Sheet уже даёт своему содержимому, поэтому здесь его нет — в отличие от фронта
export const SheetSection = ({ title, children, className }: SheetSectionProps) => (
  <View className={cn('gap-3 py-2', className)}>
    {title ? (
      <Title size="md" accessibilityRole="header" className="px-1 text-sb-ink">
        {title}
      </Title>
    ) : null}
    {children}
  </View>
);
