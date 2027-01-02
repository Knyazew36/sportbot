import { bestHoldByDay, type VacuumSession } from '@sportbot/api/entities/vacuum'
import { formatDate } from '@/shared/lib/format'
import { BarTrend } from '@/shared/ui/kit/BarTrend'
import { SoftSection } from '@/shared/ui/kit/SoftSection'
import { Tile } from '@/shared/ui/kit/Tile'
import { Text } from '@/shared/ui/kit/Typography'

/** Больше столбцов на телефоне не нажать пальцем */
const DAYS = 30

export const VacuumHoldChart = ({ sessions }: { sessions: VacuumSession[] }) => {
  const days = bestHoldByDay(sessions).slice(-DAYS)

  return (
    <SoftSection
      title='Удержание'
      aside='лучшее за день'
    >
      <Tile>
        {days.length > 1 ? (
          <BarTrend
            label='Самое долгое удержание по дням'
            unit='с'
            hint='нажми на день'
            data={days.map(day => ({
              label: formatDate(day.date, 'd MMM'),
              title: `${formatDate(day.date, 'EEEEEE, d MMM')} · уровень ${day.level}`,
              value: day.seconds,
            }))}
          />
        ) : (
          <Text
            size='sm'
            className='text-sb-ink/55'
          >
            График по дням появится после занятий в два разных дня.
          </Text>
        )}
      </Tile>
    </SoftSection>
  )
}
