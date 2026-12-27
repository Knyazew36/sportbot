import { useState } from 'react'

import { type AdminStats, useAdminStats } from '@sportbot/api/entities/admin'
import { formatDate } from '@/shared/lib/format'
import { QueryScreen } from '@/shared/ui/kit/QueryScreen'
import { SoftSection } from '@/shared/ui/kit/SoftSection'
import { SoftTabs } from '@/shared/ui/kit/SoftTabs'
import { StatTiles } from '@/shared/ui/kit/StatTiles'
import { StepChart } from '@/shared/ui/kit/StepChart'
import { Tile } from '@/shared/ui/kit/Tile'

type Metric = 'activeUsers' | 'newUsers' | 'workouts'

const METRICS: { value: Metric; label: string; unit: string }[] = [
  { value: 'activeUsers', label: 'Активные', unit: 'чел.' },
  { value: 'newUsers', label: 'Новые', unit: 'чел.' },
  { value: 'workouts', label: 'Тренировки', unit: 'трен.' },
]

const DayChart = ({ days }: { days: AdminStats['days'] }) => {
  const [metric, setMetric] = useState<Metric>('activeUsers')
  const unit = METRICS.find(m => m.value === metric)?.unit ?? ''

  return (
    <Tile className='flex flex-col gap-3'>
      <SoftTabs
        ariaLabel='Что показать по дням'
        options={METRICS}
        value={metric}
        onValueChange={setMetric}
        size='sm'
        stretch
      />
      <StepChart
        key={metric}
        data={days.map(d => ({
          label: formatDate(d.date, 'd MMM'),
          title: formatDate(d.date, 'd MMMM'),
          value: d[metric],
        }))}
        unit={unit}
        curve='line'
        className='-mx-2'
      />
    </Tile>
  )
}

// Обзор: сколько людей пришло и сколько из них тренируется. Активный — начал тренировку в боте или приложении
export const OverviewTab = () => {
  const stats = useAdminStats()

  return (
    <QueryScreen query={stats}>
      {s => (
        <div className='flex flex-col gap-6'>
          <SoftSection title='Пользователи'>
            <StatTiles
              items={[
                { label: 'всего', value: s.usersTotal },
                { label: 'прошли настройку', value: s.usersOnboarded },
              ]}
            />
          </SoftSection>
          <SoftSection title='Новые'>
            <StatTiles
              items={[
                { label: '7 дней', value: s.usersNew7 },
                { label: '30 дней', value: s.usersNew30 },
              ]}
            />
          </SoftSection>
          <SoftSection title='Тренировались'>
            <StatTiles
              items={[
                { label: 'сегодня', value: s.activeToday },
                { label: '7 дней', value: s.active7 },
                { label: '30 дней', value: s.active30 },
              ]}
            />
          </SoftSection>
          <SoftSection title='Тренировок завершено'>
            <StatTiles
              items={[
                { label: '7 дней', value: s.workouts7 },
                { label: '30 дней', value: s.workouts30 },
                { label: 'всего', value: s.workoutsTotal },
              ]}
            />
          </SoftSection>
          <SoftSection
            title='По дням'
            aside='30 дней'
          >
            <DayChart days={s.days} />
          </SoftSection>
        </div>
      )}
    </QueryScreen>
  )
}
