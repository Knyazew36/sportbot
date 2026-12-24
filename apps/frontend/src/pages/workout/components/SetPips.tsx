import { cn } from '@/shared/lib/utils'

type SetPipsProps = {
  done: number
  planned: number
  /** Подход, который сейчас на очереди: его полоса — контуром */
  number: number
}

// Сделанные — залитые полосы, текущий — контур акцентом. Полосы, а не точки: перекликаются с дорожками фона
export const SetPips = ({ done, planned, number }: SetPipsProps) => (
  <span
    aria-hidden
    className='flex gap-1'
  >
    {Array.from({ length: planned }, (_, i) => (
      <span
        key={i}
        className={cn(
          'h-3 w-1.5 transition-colors duration-300',
          i < done ? 'bg-foreground' : i === number - 1 ? 'border-primary border-[1.5px]' : 'bg-foreground/15',
        )}
      />
    ))}
  </span>
)
