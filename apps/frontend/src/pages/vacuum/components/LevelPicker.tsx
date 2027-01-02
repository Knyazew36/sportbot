import { VACUUM_LEVELS } from '@sportbot/api/entities/vacuum'
import { cn } from '@/shared/lib/utils'
import { haptic } from '@/shared/miniapp'
import { ChoiceGroup } from '@/shared/ui/kit/ChoiceTile'
import { SoftSection } from '@/shared/ui/kit/SoftSection'
import { Poster } from '@/shared/ui/kit/Typography'

// Уровень предлагает приложение, но взять можно любой: выбранный станет уровнем последнего занятия в этой позе
export const LevelPicker = ({ value, onChange }: { value: number; onChange: (level: number) => void }) => (
  <SoftSection
    title='Уровень'
    aside='можно выбрать другой'
  >
    <ChoiceGroup
      aria-label='Уровень'
      className='grid-cols-6 gap-1.5'
    >
      {VACUUM_LEVELS.map(({ level }) => (
        <button
          key={level}
          type='button'
          role='radio'
          aria-checked={level === value}
          aria-label={`Уровень ${level}`}
          onClick={() => {
            haptic.select()
            onChange(level)
          }}
          className={cn(
            'flex h-11 items-center justify-center rounded-full transition-transform select-none active:scale-95 motion-reduce:transition-none',
            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--sb-focus,var(--sb-blue))',
            level === value ? 'bg-sb-ink text-sb-paper' : 'bg-sb-ink/6 text-sb-ink/70',
          )}
        >
          <Poster
            as='span'
            size='sm'
            numeric
          >
            {level}
          </Poster>
        </button>
      ))}
    </ChoiceGroup>
  </SoftSection>
)
