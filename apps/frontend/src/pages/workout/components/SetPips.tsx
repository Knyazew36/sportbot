import { cn } from '@/shared/lib/utils'

type SetPipsProps = {
  done: number
  planned: number
  /** Подход, который сейчас на очереди: его полоса — контуром */
  number: number
}

// Сделанные — залитые полосы, текущий — контур акцентом. Пилюли, а не точки: перекликаются с дорожками фона
export const SetPips = ({ done, planned, number }: SetPipsProps) => (
  <span
    aria-hidden
    className='flex gap-1.5'
  >
    {Array.from({ length: planned }, (_, i) => (
      <span
        key={i}
        className={cn(
          'h-2.5 w-4 rounded-full transition-colors duration-300',
          i < done ? 'bg-foreground' : i === number - 1 ? 'ring-primary ring-2 ring-inset' : 'bg-foreground/15',
        )}
      />
    ))}
  </span>
)
