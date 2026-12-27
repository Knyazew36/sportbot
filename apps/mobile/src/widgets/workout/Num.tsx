import type { ComponentProps } from 'react';

import { cn } from '@/shared/lib/utils';
import { Poster } from '@/shared/ui/kit/Typography';

// Крупное число мягкой системы: веса, цели, минуты — Oswald обычным регистром («кг», «раз», «мин» строчными).
// Берём Poster ради табличных ячеек (numeric) и подгонки под ширину (fit) — своих в kit пока нет
export const Num = ({ className, ...props }: ComponentProps<typeof Poster>) => (
  <Poster {...props} className={cn('normal-case', className)} />
);
