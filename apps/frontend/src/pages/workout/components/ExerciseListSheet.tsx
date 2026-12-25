import { CheckIcon, PlusIcon } from 'lucide-react'

import { ROUTES } from '@/shared/config/paths'
import { cn } from '@/shared/lib/utils'
import { ButtonLink } from '@/shared/ui/kit/ButtonLink'
import { List, ListRow } from '@/shared/ui/kit/ListRow'
import { Eyebrow, Poster } from '@/shared/ui/kit/Typography'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/shared/ui/shadcn/sheet'

import type { Lane } from '../model/lanes'

type ExerciseListSheetProps = {
  open: boolean
  title: string
  lanes: Lane[]
  onClose: () => void
  onPick: (id: number) => void
}

// Все упражнения тренировки: порядок свободный, выбрать можно любое.
// Те же строки между линейками, что у плана тренировки на «Сегодня» — список один, читается одинаково
export const ExerciseListSheet = ({ open, title, lanes, onClose, onPick }: ExerciseListSheetProps) => (
  <Sheet
    open={open}
    onOpenChange={next => !next && onClose()}
  >
    <SheetContent>
      <SheetHeader>
        <SheetTitle>Упражнения</SheetTitle>
        <SheetDescription>{title}</SheetDescription>
      </SheetHeader>
      <div className='px-gutter flex min-h-0 flex-col gap-4 overflow-y-auto pb-6'>
        <List>
          {lanes.map(lane => {
            const done = lane.charge >= 1
            const state = [lane.working ? 'делаю сейчас' : lane.shown ? 'смотрю' : null, lane.weightChange]
              .filter(Boolean)
              .join(' · ')
            return (
              <ListRow
                key={lane.key}
                lead={lane.label}
                className={cn(
                  '-mx-gutter px-gutter hover:bg-accent/60 relative transition-colors',
                  lane.working && 'bg-accent',
                )}
                title={
                  // Вся строка — переход к упражнению: кнопка растянута на строку
                  <button
                    type='button'
                    className='text-left after:absolute after:inset-0'
                    aria-current={lane.working ? 'step' : undefined}
                    onClick={() => {
                      onPick(lane.id)
                      onClose()
                    }}
                  >
                    {lane.name}
                  </button>
                }
                meta={lane.meta}
                trail={
                  <Poster
                    as='span'
                    size='md'
                    tone={done ? 'faint' : 'inherit'}
                    className='flex items-center gap-1.5 whitespace-nowrap'
                    aria-label={`${lane.sets} из ${lane.planned}${done ? ', сделано' : ''}`}
                  >
                    {done && (
                      <CheckIcon
                        className='size-4'
                        strokeWidth={3}
                        aria-hidden
                      />
                    )}
                    {lane.sets}/{lane.planned}
                  </Poster>
                }
              >
                {state && (
                  <Eyebrow
                    as='p'
                    tone='primary'
                    className='mt-1.5'
                  >
                    {state}
                  </Eyebrow>
                )}
              </ListRow>
            )
          })}
        </List>
        <ButtonLink
          to={ROUTES.WORKOUT_ADD}
          variant='outline'
        >
          <PlusIcon strokeWidth={3} />
          Добавить упражнение
        </ButtonLink>
      </div>
    </SheetContent>
  </Sheet>
)
