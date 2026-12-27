export type DayCellMark = 'done' | 'missed' | 'paused' | 'plan' | 'rest' | 'none'

// Метки дня общие для недели (WeekDots) и месяца (DayCell); none — обычный день без отметки
export const DAY_MARK_CLASS: Record<DayCellMark, string> = {
  done: 'bg-sb-blue text-sb-paper',
  missed: 'bg-sb-ink/8 text-sb-ink/45',
  paused: 'bg-sb-ink/8 text-sb-ink/45',
  plan: 'border-sb-ink/35 text-sb-ink border-[1.5px] border-dashed',
  rest: 'text-sb-ink/35',
  none: 'text-sb-ink',
}

export const DAY_TODAY_CLASS = 'border-sb-ink text-sb-ink border-2 border-solid'
