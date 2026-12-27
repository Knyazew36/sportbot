import { View } from 'react-native';
import { X } from 'lucide-react-native';

import { cn } from '@/shared/lib/utils';

import { Icon } from './Icon';
import { Poster, Text } from './Typography';

// Пронумерованные шаги: техника упражнения, «как делать» у растяжки (StepList фронта)
export const SoftStepList = ({ items, size = 'md', className }: { items: string[]; size?: 'md' | 'lg'; className?: string }) => (
  <View className={cn(size === 'lg' ? 'gap-3' : 'gap-2.5', className)}>
    {items.map((item, i) => (
      <View key={item} className="flex-row items-baseline gap-2">
        <Poster size={size === 'lg' ? 'md' : 'sm'} className="w-6 text-sb-blue">
          {i + 1}
        </Poster>
        <Text size={size === 'lg' ? 'lg' : 'md'} className="flex-1 text-sb-ink">
          {item}
        </Text>
      </View>
    ))}
  </View>
);

/** Типичные ошибки: крестики встают в колонку цифр шагов (MistakeList фронта) */
export const SoftMistakeList = ({ items, className }: { items: string[]; className?: string }) => (
  <View className={cn('gap-1.5', className)}>
    {items.map((item) => (
      <View key={item} className="flex-row items-start gap-2">
        <View className="w-6 pt-[3px]">
          <Icon as={X} strokeWidth={3.5} className="size-3.5 text-sb-danger" />
        </View>
        <Text className="flex-1 text-sb-ink/80">{item.charAt(0).toUpperCase() + item.slice(1)}</Text>
      </View>
    ))}
  </View>
);
