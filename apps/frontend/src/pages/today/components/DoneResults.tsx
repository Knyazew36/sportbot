import { useWorkoutSummary } from '@sportbot/api/entities/workout'
import { SectionHead } from '@/shared/ui/kit/SectionHead'
import { CooldownOffer } from '@/widgets/workout/CooldownOffer'
import { WorkoutRecords } from '@/widgets/workout-records/WorkoutRecords'

const RECORDS_ON_TODAY = 3

// Заминка следующим шагом и рекорды. Загрузку и ошибку того же запроса показывает карточка дня
export const DoneResults = ({ workoutId }: { workoutId: number }) => {
  const summary = useWorkoutSummary(workoutId)
  const s = summary.data
  if (!s) return null

  return (
    <>
      {/* Сделанную заминку не предлагаем повторно — как и напоминание на итоге */}
      {s.timing?.cooldownSeconds == null && (
        // empty:hidden — растяжек может не быть, пустая обёртка добавила бы двойной отступ
        <div className='px-gutter empty:hidden'>
          <CooldownOffer workoutId={workoutId} />
        </div>
      )}
      {s.records.length > 0 && (
        <section className='flex flex-col gap-3'>
          <SectionHead title='Рекорды сегодня' />
          <div className='px-gutter'>
            <WorkoutRecords
              records={s.records}
              limit={RECORDS_ON_TODAY}
            />
          </div>
        </section>
      )}
    </>
  )
}
