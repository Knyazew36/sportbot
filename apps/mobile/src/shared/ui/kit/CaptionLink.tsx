import type { ReactNode } from 'react';
import type { Href } from 'expo-router';
import { ChevronRight } from 'lucide-react-native';

import { cn } from '@/shared/lib/utils';

import { Icon } from './Icon';
import { Pressable } from './Pressable';
import { pressTarget } from './to';
import { Text } from './Typography';

// Тихая подпись-переход по центру: сводка, из которой можно провалиться в подробности
export const CaptionLink = ({ to, children, className }: { to: Href; children: ReactNode; className?: string }) => (
  <Pressable
    accessibilityRole="link"
    hitSlop={12}
    onPress={pressTarget({ to })}
    className={cn('flex-row items-center justify-center gap-1 self-center py-1 active:opacity-60', className)}
  >
    <Text size="xs" className="shrink text-sb-ink/55">
      {children}
    </Text>
    <Icon as={ChevronRight} className="size-3.5 shrink-0 text-sb-ink/55" />
  </Pressable>
);
