import type { ReactNode } from 'react';
import { View } from 'react-native';
import { ChevronRight, GripVertical } from 'lucide-react-native';

import { haptic } from '@/shared/lib/haptics';
import { cn } from '@/shared/lib/utils';
import { Icon } from '@/shared/ui/kit/Icon';
import { PRESS } from '@/shared/ui/kit/press';
import { Pressable } from '@/shared/ui/kit/Pressable';
import { Text } from '@/shared/ui/kit/Typography';

/** Ручка перетаскивания — общая у строк, суперсетов и тренировок программы */
export const Grip = ({ label }: { label: string }) => (
  <View accessibilityLabel={label} accessibilityHint="Удерживай и тяни" className="min-h-11 w-11 grow items-center justify-center">
    <Icon as={GripVertical} className="size-5 text-sb-ink/35" />
  </View>
);

type SortRowProps = {
  /** Обёртка ручки от Sortable: тянется только за неё */
  handle: (child: ReactNode) => ReactNode;
  handleLabel: string;
  /** Знак слева от названия: буква тренировки, «A1» у суперсета */
  lead?: ReactNode;
  title: string;
  /** Строки под названием */
  children?: ReactNode;
  onPress: () => void;
  accessibilityRole?: 'button' | 'link';
  className?: string;
};

// Мягкая строка под старым Sortable (SortableRow фронта): в kit такого списка нет
export const SortRow = ({
  handle,
  handleLabel,
  lead,
  title,
  children,
  onPress,
  accessibilityRole = 'button',
  className,
}: SortRowProps) => (
  <View className={cn('bg-sb-sheet rounded-tile min-h-16 flex-row items-stretch', className)}>
    {handle(<Grip label={handleLabel} />)}
    <Pressable
      accessibilityRole={accessibilityRole}
      onPress={() => {
        haptic.tap();
        onPress();
      }}
      className={cn('min-w-0 flex-1 flex-row items-center gap-3 py-3 pr-3', PRESS)}
    >
      {lead}
      <View className="min-w-0 flex-1 gap-0.5">
        <Text size="lg" medium className="text-sb-ink">
          {title}
        </Text>
        {children}
      </View>
      <Icon as={ChevronRight} className="size-5 shrink-0 text-sb-ink/35" />
    </Pressable>
  </View>
);
