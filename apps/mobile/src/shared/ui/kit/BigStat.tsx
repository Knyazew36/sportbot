import type { ReactNode } from 'react';
import { View } from 'react-native';

import { cn } from '@/shared/lib/utils';

import { Label } from './label';
import { Poster, Unit } from './Typography';

type BigStatProps = {
  value: ReactNode;
  unit?: string;
  /** Что это за число */
  caption?: ReactNode;
  /** Вывод или сравнение под подписью */
  children?: ReactNode;
  className?: string;
};

// Один крупный итог внутри плитки: число, подпись и вывод фразой
export const BigStat = ({ value, unit, caption, children, className }: BigStatProps) => (
  <View className={cn('gap-2', className)}>
    <Poster size="3xl" fit className="self-stretch text-sb-ink">
      {value}
      {unit ? <Unit className="text-[22px]">{` ${unit}`}</Unit> : null}
    </Poster>
    <Label size="sm" className="text-sb-ink/55">
      {caption}
    </Label>
    <Label size="sm">{children}</Label>
  </View>
);
