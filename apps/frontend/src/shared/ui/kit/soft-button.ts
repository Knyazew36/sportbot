import { cva } from 'class-variance-authority'

// Второстепенные действия без тени: тень на экране есть только у главной клавиши
export const softButtonVariants = cva(
  'font-grotesk inline-flex items-center justify-center gap-2 tracking-[-0.02em] whitespace-nowrap normal-case select-none transition-transform active:scale-[0.98] motion-reduce:transition-none disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--sb-focus,var(--sb-blue)) [&_svg]:size-4.5 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        outline: 'border-sb-ink/15 text-sb-ink border-[1.5px]',
        tonal: 'bg-sb-ink/6 text-sb-ink',
        /** Для чернильной карточки */
        paper: 'bg-sb-paper text-sb-ink',
        primary: 'bg-sb-blue text-sb-paper',
        danger: 'border-sb-danger/40 text-sb-danger border-[1.5px]',
        /** «Делай», «отдых», «разминка» — цвета состояний тренировки, только по смыслу; текст всегда чёрный */
        success: 'bg-mint text-black',
        rest: 'bg-(--sb-rest) text-black',
        warmup: 'bg-(--sb-warmup) text-black',
        /** «Спасибо» звёздами; нажатое состояние — aria-pressed */
        gold: 'border-sb-gold/50 text-sb-gold aria-pressed:bg-sb-gold-tint border-[1.5px]',
        ghost: 'text-sb-ink/70',
      },
      size: {
        md: 'h-12 rounded-full px-5 text-[15px] font-bold [&_svg]:stroke-[2.5]',
        lg: 'rounded-key h-14 px-6 text-[16px] font-bold [&_svg]:stroke-[2.5]',
        icon: 'size-11 shrink-0 rounded-full [&_svg]:stroke-[2.5]',
        sm: 'h-10 rounded-full px-4 text-[14px] font-bold [&_svg]:stroke-[2.5]',
        'icon-sm': 'size-9 shrink-0 rounded-full [&_svg]:stroke-[2.5]',
      },
    },
    defaultVariants: { variant: 'outline', size: 'md' },
  },
)
