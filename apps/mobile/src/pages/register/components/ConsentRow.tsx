import type { ReactNode } from 'react';
import { View } from 'react-native';
import { Check } from 'lucide-react-native';

import { haptic } from '@/shared/lib/haptics';
import { cn } from '@/shared/lib/utils';
import { Icon } from '@/shared/ui/kit/Icon';
import { Pressable } from '@/shared/ui/kit/Pressable';

type ConsentRowProps = {
  value: boolean;
  onValueChange: (value: boolean) => void;
  invalid?: boolean;
  /** Фраза рядом с отметкой; ссылки внутри неё нажимаются сами */
  children: ReactNode;
};

// Согласие в анкете — это отметка, а не переключатель настройки
export const ConsentRow = ({ value, onValueChange, invalid, children }: ConsentRowProps) => (
  <View className="flex-row items-start gap-3">
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: value }}
      accessibilityLabel="Согласие на обработку данных и правила"
      hitSlop={10}
      onPress={() => {
        haptic.tap();
        onValueChange(!value);
      }}
      className={cn(
        'size-7 items-center justify-center rounded-[10px] border-2',
        value ? 'bg-sb-blue border-sb-blue' : invalid ? 'border-sb-danger' : 'border-sb-ink/25',
      )}
    >
      {value ? <Icon as={Check} strokeWidth={3.5} className="text-sb-paper size-4" /> : null}
    </Pressable>
    <View className="flex-1">{children}</View>
  </View>
);
