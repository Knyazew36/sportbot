export type DayCellMark = 'done' | 'missed' | 'paused' | 'plan' | 'rest' | 'none';

// Метки дня общие для недели (WeekDots) и месяца (DayCell); none — обычный день без отметки
export const DAY_MARK: Record<DayCellMark, { box: string; text: string }> = {
  done: { box: 'bg-sb-blue', text: 'text-sb-paper' },
  missed: { box: 'bg-sb-ink/10', text: 'text-sb-ink/45' },
  paused: { box: 'bg-sb-ink/10', text: 'text-sb-ink/45' },
  plan: { box: 'border-sb-ink/35 border-[1.5px] border-dashed', text: 'text-sb-ink' },
  rest: { box: '', text: 'text-sb-ink/35' },
  none: { box: '', text: 'text-sb-ink' },
};

/** Кольцо сегодняшнего незакрытого дня */
export const DAY_TODAY = { box: 'border-sb-ink border-2 border-solid', text: 'text-sb-ink' };
