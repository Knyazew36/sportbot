import { View } from 'react-native';

import { cn } from '@/shared/lib/utils';

// Подходы занятия: сделанные — синие, текущий (на отдыхе — следующий) — приглушённый
export const SetBars = ({ total, done }: { total: number; done: number }) => (
  <View importantForAccessibility="no-hide-descendants" className="flex-row gap-1 px-5 py-1">
    {Array.from({ length: total }, (_, i) => (
      <View
        key={i}
        className={cn('h-1.5 flex-1 rounded-full', i < done ? 'bg-sb-blue' : i === done ? 'bg-sb-ink/55' : 'bg-sb-ink/8')}
      />
    ))}
  </View>
);
