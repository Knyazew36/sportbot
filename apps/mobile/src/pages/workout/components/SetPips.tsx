import { View } from 'react-native';

import { cn } from '@/shared/lib/utils';

type SetPipsProps = {
  done: number;
  planned: number;
  /** Подход, который сейчас на очереди: его полоса — контуром */
  number: number;
};

// Сделанные — залитые, текущий — контур акцентом
export const SetPips = ({ done, planned, number }: SetPipsProps) => (
  <View className="flex-row gap-1.5">
    {Array.from({ length: planned }, (_, i) => (
      <View
        key={i}
        className={cn(
          'h-2.5 w-4 rounded-full',
          i < done ? 'bg-foreground' : i === number - 1 ? 'border-primary border-2' : 'bg-foreground/15',
        )}
      />
    ))}
  </View>
);
