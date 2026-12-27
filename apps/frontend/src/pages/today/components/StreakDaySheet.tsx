import { ChevronRightIcon } from 'lucide-react'

import { ShareWorkoutButton } from '@/features/share-workout/ShareWorkoutButton'
import { useStatsDay } from '@sportbot/api/entities/stats'
import { buildPath, ROUTES } from '@/shared/config/paths'
import { formatDate } from '@/shared/lib/format'
import { QueryScreen } from '@/shared/ui/kit/QueryScreen'
import { SoftLink } from '@/shared/ui/kit/SoftButton'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/shared/ui/shadcn/sheet'
import { DayWorkout } from '@/widgets/stats/DayWorkout'

type StreakDaySheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Остаётся заданной и после закрытия, чтобы шторка не опустела на анимации */
  date: string | null
}

// Тренировки дня из серии: что делали, поделиться карточкой и перейти к полной странице с рекордами и правкой
export const StreakDaySheet = ({ open, onOpenChange, date }: StreakDaySheetProps) => {
  const day = useStatsDay(date)

  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
    >
      <SheetContent fullHeight>
        <SheetHeader>
          <SheetTitle>{formatDate(date, 'd MMMM')}</SheetTitle>
          <SheetDescription className='first-letter:uppercase'>{formatDate(date, 'EEEE')}</SheetDescription>
        </SheetHeader>
        <div className='flex min-h-0 flex-col overflow-y-auto pb-5'>
          <QueryScreen
            query={day}
            rows={3}
          >
            {d => (
              <div className='flex flex-col gap-8'>
                {d.workouts.map(w => (
                  <div
                    key={w.id}
                    className='px-gutter flex flex-col gap-3'
                  >
                    <DayWorkout workout={w} />
                    <div className='grid grid-cols-2 gap-2'>
                      <ShareWorkoutButton workoutId={w.id} />
                      <SoftLink
                        to={buildPath(ROUTES.STATS_WORKOUT, { workoutId: w.id })}
                        variant='tonal'
                        size='lg'
                      >
                        Подробнее
                        <ChevronRightIcon aria-hidden />
                      </SoftLink>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </QueryScreen>
        </div>
      </SheetContent>
    </Sheet>
  )
}
