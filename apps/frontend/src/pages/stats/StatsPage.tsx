import { Screen } from '@/shared/ui/kit/Screen'
import { ScreenTitle } from '@/shared/ui/kit/ScreenTitle'
import { SoftTabs } from '@/shared/ui/kit/SoftTabs'
import { AttendanceSection } from '@/widgets/stats/AttendanceSection'
import { CalendarSection } from '@/widgets/stats/CalendarSection'
import { DurationSection } from '@/widgets/stats/DurationSection'
import { MuscleLoadSection } from '@/widgets/stats/MuscleLoadSection'
import { PeriodBar } from '@/widgets/stats/PeriodBar'
import { usePeriod } from '@/widgets/stats/periods'
import { ProgressListSection } from '@/widgets/stats/ProgressListSection'
import { RecordsSection } from '@/widgets/stats/RecordsSection'
import { StatsSummarySection } from '@/widgets/stats/StatsSummarySection'
import { TonnageSection } from '@/widgets/stats/TonnageSection'

import { AddWorkoutButton } from './components/AddWorkoutButton'
import { FastingTab } from './components/FastingTab'
import { VacuumTab } from './components/VacuumTab'
import { useStatsTabs } from './model/use-stats-tabs'
import { useTab } from './model/use-tab'

// Статистика (frontend-tz, 12): три вопроса, каждый на своей вкладке — «я расту?», «всё ли тело работает?»,
// «хожу ли регулярно?». С главной в посещения ведёт плашка недели. Вес тела — в профиле. Цифры считает бэк — те же, что в боте.
// В посещениях период стоит у графика, а не над календарём: календарь листается по месяцам и от периода не зависит
const StatsPage = () => {
  const [picked, setTab] = useTab()
  const [period] = usePeriod()
  const tabs = useStatsTabs()
  // Удалили последнее занятие — вкладки «Вакуум» больше нет, показываем первую
  const tab = picked === 'vacuum' && !tabs.some(option => option.value === picked) ? 'progress' : picked

  return (
    <Screen
      header={
        <div className='flex flex-col gap-4 pt-4'>
          <ScreenTitle title='Статистика' />
          <div className='px-gutter'>
            <SoftTabs
              ariaLabel='Раздел статистики'
              options={tabs}
              value={tab}
              onValueChange={setTab}
              stretch
            />
          </div>
        </div>
      }
      className='gap-6 pt-4 pb-10'
    >
      {tab === 'progress' && (
        <>
          <PeriodBar />
          <ProgressListSection period={period} />
          <TonnageSection period={period} />
          <RecordsSection period={period} />
        </>
      )}
      {tab === 'muscles' && (
        <>
          <PeriodBar />
          <MuscleLoadSection period={period} />
        </>
      )}
      {tab === 'attendance' && (
        <>
          <StatsSummarySection />
          <CalendarSection />
          <AddWorkoutButton />
          <PeriodBar />
          <AttendanceSection period={period} />
          <DurationSection period={period} />
        </>
      )}
      {tab === 'fasting' && <FastingTab />}
      {tab === 'vacuum' && <VacuumTab />}
    </Screen>
  )
}

export default StatsPage
