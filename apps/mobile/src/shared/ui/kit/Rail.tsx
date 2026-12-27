import type { ReactNode } from 'react';
import { ScrollView, View } from 'react-native';

import { cn } from '@/shared/lib/utils';

// Лента листается пальцем и не растягивает экран списком
export const Rail = ({ children, className }: { children: ReactNode; className?: string }) => (
  <ScrollView
    horizontal
    showsHorizontalScrollIndicator={false}
    keyboardShouldPersistTaps="handled"
    decelerationRate="fast"
    className="grow-0"
    contentContainerClassName={cn('gap-2.5 px-5 py-1', className)}
  >
    {children}
  </ScrollView>
);

/** Карточка ленты: ширину задаёт className. Плитке внутри — grow, чтобы все были одной высоты */
export const RailItem = ({ children, className }: { children: ReactNode; className?: string }) => (
  <View className={cn('shrink-0', className)}>{children}</View>
);
