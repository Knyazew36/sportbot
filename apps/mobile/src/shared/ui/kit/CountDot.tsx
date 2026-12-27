import { View } from 'react-native';

import { cn } from '@/shared/lib/utils';

import { Text } from './Typography';

type CountDotProps = {
  count: number;
  className?: string;
  accessibilityLabel?: string;
};

// Круглый счётчик: сколько дел ждёт. Ноль не показываем; место в углу задаёт className
export const CountDot = ({ count, className, accessibilityLabel }: CountDotProps) =>
  count > 0 ? (
    <View
      accessibilityLabel={accessibilityLabel}
      className={cn('bg-sb-blue h-5 min-w-5 shrink-0 items-center justify-center rounded-full px-1.5', className)}
    >
      <Text medium maxFontSizeMultiplier={1.2} className="text-[11px] leading-[14px] tracking-normal text-sb-paper tabular-nums">
        {count > 99 ? '99+' : count}
      </Text>
    </View>
  ) : null;
