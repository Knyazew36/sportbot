import { cn } from '@/shared/lib/utils'

type CountDotProps = {
  count: number
  className?: string
  'aria-label'?: string
}

// Круглый счётчик: сколько дел ждёт. Ноль не показываем; место в углу задаёт className
export const CountDot = ({ count, className, ...props }: CountDotProps) =>
  count > 0 ? (
    <span
      className={cn(
        'bg-sb-blue text-sb-paper font-grotesk inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full px-1.5 text-[11px] leading-none font-semibold tracking-normal tabular-nums',
        className,
      )}
      {...props}
    >
      {count > 99 ? '99+' : count}
    </span>
  ) : null
