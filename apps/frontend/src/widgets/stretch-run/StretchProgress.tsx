import { cn } from '@/shared/lib/utils'

type StretchProgressProps = {
  ids: number[]
  current: number
  done: ReadonlySet<number>
  mainCount: number
}

// Текущая залита, пройденные бледнее: к растяжке можно перейти из списка, поэтому «всё слева пройдено» было бы враньём.
// «Если есть время» — бледнее основного блока
export const StretchProgress = ({ ids, current, done, mainCount }: StretchProgressProps) => (
  <div className='flex gap-1 px-gutter pt-3'>
    {ids.map((id, i) => (
      <span
        key={id}
        className={cn(
          'h-1.5 flex-1 rounded-full',
          i === current
            ? 'bg-primary'
            : done.has(id)
              ? 'bg-primary/50'
              : i < mainCount
                ? 'bg-foreground/15'
                : 'bg-foreground/7',
        )}
      />
    ))}
  </div>
)
