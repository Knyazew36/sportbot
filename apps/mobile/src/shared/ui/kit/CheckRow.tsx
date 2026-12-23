import type { ReactNode } from 'react';
import { View } from 'react-native';
import { Check } from 'lucide-react-native';

import { haptic } from '@/shared/lib/haptics';
import { cn } from '@/shared/lib/utils';

import { Icon } from './Icon';
import { Pressable } from './Pressable';

type CheckRowProps = {
  value: boolean;
  onValueChange: (value: boolean) => void;
  accessibilityLabel: string;
  invalid?: boolean;
  /** Фраза рядом с квадратом; ссылки внутри неё нажимаются сами */
  children: ReactNode;
};

// Квадрат-галочка с фразой: согласие в анкете — это отметка, а не переключатель настройки
export const CheckRow = ({ value, onValueChange, accessibilityLabel, invalid, children }: CheckRowProps) => (
  <View className="flex-row items-start gap-3">
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: value }}
      accessibilityLabel={accessibilityLabel}
      hitSlop={12}
      onPress={() => {
        haptic.tap();
        onValueChange(!value);
      }}
      className={cn(
        'size-7 items-center justify-center border-2',
        invalid ? 'border-destructive' : 'border-foreground',
        value ? 'bg-primary' : 'bg-background',
      )}
    >
      {value ? <Icon as={Check} strokeWidth={3.5} className="text-primary-foreground size-4" /> : null}
    </Pressable>
    <View className="flex-1">{children}</View>
  </View>
);
