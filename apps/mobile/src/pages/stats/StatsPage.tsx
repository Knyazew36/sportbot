import { View } from 'react-native';

import { PosterTabs } from '@/shared/ui/kit/PosterTabs';
import { Screen } from '@/shared/ui/kit/Screen';
import { AttendanceSection } from '@/widgets/stats/AttendanceSection';
import { CalendarSection } from '@/widgets/stats/CalendarSection';
import { DurationSection } from '@/widgets/stats/DurationSection';
import { MuscleLoadSection } from '@/widgets/stats/MuscleLoadSection';
import { PeriodBar } from '@/widgets/stats/PeriodBar';
import { usePeriod } from '@/widgets/stats/periods';
import { ProgressListSection } from '@/widgets/stats/ProgressListSection';
import { RecordsSection } from '@/widgets/stats/RecordsSection';
import { StatsSummarySection } from '@/widgets/stats/StatsSummarySection';
import { TonnageSection } from '@/widgets/stats/TonnageSection';

import { AddWorkoutButton } from './components/AddWorkoutButton';
import { TABS, useTab } from './model/use-tab';

// В посещениях период стоит у графика, а не над календарём: календарь листается по месяцам и от периода не зависит
const StatsPage = () => {
  const [tab, setTab] = useTab();
  const [period] = usePeriod();

  return (
    <Screen className="gap-8 pb-10">
      <View className="px-gutter">
        <PosterTabs tabs={TABS} value={tab} onValueChange={setTab} />
      </View>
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
    </Screen>
  );
};

export default StatsPage;
