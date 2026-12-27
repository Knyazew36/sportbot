import type { ReactNode } from 'react';
import { View } from 'react-native';

import { cn } from '@/shared/lib/utils';

/**
 * Подложка нижней зоны экрана (StickyFooter фронта) без линейки сверху; фон-стекло даёт Screen.
 * Отдаётся в <Screen footer={…}>. По умолчанию столбец: KeyButton во всю ширину, тихие кнопки под ней
 */
export const SoftStickyFooter = ({ children, className }: { children?: ReactNode; className?: string }) => (
  <View className={cn('px-gutter gap-2 pt-3 pb-3', className)}>{children}</View>
);
