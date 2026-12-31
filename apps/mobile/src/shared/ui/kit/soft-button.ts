export type SoftVariant =
  | 'outline'
  | 'tonal'
  | 'paper'
  | 'quiet'
  | 'primary'
  | 'danger'
  | 'success'
  | 'rest'
  | 'warmup'
  | 'gold'
  | 'fast'
  | 'ghost';

export type SoftSize = 'md' | 'lg' | 'icon' | 'sm' | 'icon-sm';

export const SOFT_VARIANT: Record<SoftVariant, { box: string; text: string; spinner?: string }> = {
  outline: { box: 'border-sb-ink/15 border-[1.5px]', text: 'text-sb-ink' },
  tonal: { box: 'bg-sb-ink/6', text: 'text-sb-ink' },
  /** Для чернильной карточки */
  paper: { box: 'bg-sb-paper', text: 'text-sb-ink' },
  /** Второстепенная на фоне экрана: paper там сливается с ним, особенно в тёмной теме */
  quiet: { box: 'bg-sb-ink/12 border-sb-ink/25 border-[1.5px]', text: 'text-sb-ink' },
  primary: { box: 'bg-sb-blue', text: 'text-sb-paper', spinner: 'accent-sb-paper' },
  danger: { box: 'border-sb-danger/40 border-[1.5px]', text: 'text-sb-danger', spinner: 'accent-sb-danger' },
  /** «Делай», «отдых», «разминка» — цвета состояний тренировки, только по смыслу; текст всегда чёрный */
  success: { box: 'bg-mint', text: 'text-black', spinner: 'accent-black' },
  rest: { box: 'bg-rest', text: 'text-black', spinner: 'accent-black' },
  warmup: { box: 'bg-warmup', text: 'text-black', spinner: 'accent-black' },
  /** «Спасибо» звёздами */
  gold: { box: 'border-sb-gold/50 border-[1.5px]', text: 'text-sb-gold' },
  /** Главное действие голодания: primary в его цвете — sb-fast-scope фронта в RN нет */
  fast: { box: 'bg-sb-fast', text: 'text-sb-paper', spinner: 'accent-sb-paper' },
  ghost: { box: '', text: 'text-sb-ink/70' },
};

/** hit — сколько добавить зоне нажатия, чтобы она была не меньше 44pt */
export const SOFT_SIZE: Record<SoftSize, { box: string; text: string; hit: number; stroke?: number }> = {
  md: { box: 'min-h-12 rounded-full px-5 py-1.5', text: 'font-sans-bold text-[15px] leading-[19px]', hit: 0, stroke: 2.5 },
  lg: { box: 'min-h-14 rounded-key px-6 py-2', text: 'font-sans-bold text-[16px] leading-[20px]', hit: 0, stroke: 2.5 },
  icon: { box: 'size-11 shrink-0 rounded-full', text: '', hit: 0, stroke: 2.5 },
  sm: { box: 'min-h-10 rounded-full px-4 py-1', text: 'font-sans-bold text-[14px] leading-[18px]', hit: 2, stroke: 2.5 },
  'icon-sm': { box: 'size-9 shrink-0 rounded-full', text: '', hit: 4, stroke: 2.5 },
};
