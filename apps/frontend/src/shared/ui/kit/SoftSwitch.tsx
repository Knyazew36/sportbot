import { cn } from '@/shared/lib/utils'
import { haptic } from '@/shared/miniapp'

type SoftSwitchProps = {
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  disabled?: boolean
  id?: string
  'aria-label'?: string
  className?: string
}

// Круглый тумблер. Невидимое поле after расширяет цель нажатия до 44px
export const SoftSwitch = ({ checked, onCheckedChange, className, ...props }: SoftSwitchProps) => (
  <button
    type='button'
    role='switch'
    aria-checked={checked}
    className={cn(
      'relative h-7 w-12 shrink-0 rounded-full after:absolute after:-inset-2',
      'transition-colors duration-200 motion-reduce:transition-none',
      'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--sb-focus,var(--sb-blue))',
      'disabled:pointer-events-none disabled:opacity-40',
      checked ? 'bg-sb-blue' : 'bg-sb-ink/15',
      className,
    )}
    onClick={() => {
      haptic.tap()
      onCheckedChange(!checked)
    }}
    {...props}
  >
    <span
      aria-hidden
      className={cn(
        'bg-sb-sheet dark:bg-sb-ink absolute top-0.5 left-0.5 size-6 rounded-full',
        'transition-transform duration-200 motion-reduce:transition-none',
        checked && 'translate-x-5',
      )}
    />
  </button>
)
