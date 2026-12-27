import { CheckIcon, PlusIcon } from 'lucide-react'

import { ROUTES } from '@/shared/config/paths'
import { cn } from '@/shared/lib/utils'
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup'
import { SheetSection } from '@/shared/ui/kit/SheetSection'
import { SoftLink } from '@/shared/ui/kit/SoftButton'
import { Poster } from '@/shared/ui/kit/Typography'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/shared/ui/shadcn/sheet'

import type { Lane } from '../model/lanes'

type ExerciseListSheetProps = {
  open: boolean
  title: string
  lanes: Lane[]
  onClose: () => void
  onPick: (id: number) => void
}

// Все упражнения тренировки: порядок свободный, выбрать можно любое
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
      <SheetSection className='min-h-0 overflow-y-auto pb-6'>
        {/* shrink-0: в прокручиваемой колонке список иначе сжимался бы, а не прокручивался */}
        <RowGroup className='shrink-0'>
          {lanes.map(lane => {
            const done = lane.charge >= 1
            const state = [lane.working ? 'делаю сейчас' : lane.shown ? 'смотрю' : null, lane.weightChange]
              .filter(Boolean)
              .join(', ')
            return (
              <Row
                key={lane.key}
                lead={
                  <Poster
                    as='span'
                    size='sm'
                    tone='primary'
                  >
                    {lane.label}
                  </Poster>
                }
                title={lane.name}
                meta={lane.meta}
                current={lane.working}
                className={cn(lane.working && 'bg-sb-tint')}
                onClick={() => {
                  onPick(lane.id)
                  onClose()
                }}
                trail={
                  <Poster
                    as='span'
                    size='md'
                    numeric
                    tone={done ? 'faint' : 'default'}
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
                {state && <span className='text-sb-blue text-[13px] font-medium'>{state}</span>}
              </Row>
            )
          })}
        </RowGroup>
        <SoftLink
          to={ROUTES.WORKOUT_ADD}
          variant='tonal'
          size='lg'
          className='shrink-0'
        >
          <PlusIcon aria-hidden />
          Добавить упражнение
        </SoftLink>
      </SheetSection>
    </SheetContent>
  </Sheet>
)
