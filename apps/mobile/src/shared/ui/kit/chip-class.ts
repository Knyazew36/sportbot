import { cn } from '@/shared/lib/utils';

import { PRESS } from './press';

export const chipClass = (selected?: boolean) =>
  cn('min-h-9 shrink-0 flex-row items-center justify-center gap-1.5 rounded-full px-3.5 py-1', PRESS, selected ? 'bg-sb-ink' : 'bg-sb-ink/6');

export const chipTextClass = (selected?: boolean) => (selected ? 'text-sb-paper' : 'text-sb-ink');

/** Чип высотой 36 — добираем зону нажатия до 44 */
export const CHIP_HIT = { top: 4, bottom: 4 };
