import { Children, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { cn } from '@/shared/lib/utils';

import { Label } from './label';
import { Text } from './Typography';

// Список «подпись — значение» для шторок и сводок
export const FactList = ({ children, className }: { children: ReactNode; className?: string }) => (
  <View className={cn(className)}>
    {Children.toArray(children).map((child, i) => (
      <View key={i}>
        {i > 0 ? <View className="bg-sb-ink/10" style={{ height: StyleSheet.hairlineWidth }} /> : null}
        {child}
      </View>
    ))}
  </View>
);

type FactRowProps = {
  label: string;
  value: ReactNode;
  /** Пояснение под подписью */
  hint?: string;
  className?: string;
};

// Одна пара внутри FactList
export const FactRow = ({ label, value, hint, className }: FactRowProps) => (
  <View className={cn('flex-row items-start justify-between gap-4 py-3', className)}>
    <View className="max-w-[60%] gap-0.5">
      <Text size="sm" className="text-sb-ink/55">
        {label}
      </Text>
      {hint ? (
        <Text size="2xs" className="text-sb-ink/55">
          {hint}
        </Text>
      ) : null}
    </View>
    <View className="min-w-0 flex-1 items-end">
      <Label size="sm" className="font-sans-medium text-right text-sb-ink tabular-nums">
        {value}
      </Label>
    </View>
  </View>
);
