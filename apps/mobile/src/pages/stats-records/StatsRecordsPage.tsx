import { router, useLocalSearchParams } from 'expo-router';

import { useRecords } from '@/shared/local/entities/stats';

import { Screen } from '@/shared/ui/kit/Screen';
import { SoftQueryState } from '@/shared/ui/kit/SoftQueryState';
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar';
import { exerciseStatsLink, statsHome } from '@/widgets/stats/links';
import { usePeriod } from '@/widgets/stats/periods';
import { RecordRow } from '@/widgets/stats/RecordRow';

const StatsRecordsPage = () => {
  const { userId: rawUserId } = useLocalSearchParams<{ userId?: string }>();
  const userId = Number(rawUserId) || undefined;
  const [period] = usePeriod();
  const records = useRecords({}, userId);

  return (
    <Screen
      refreshable
      header={<SoftTopBar onBack={() => router.dismissTo(statsHome(userId, period))} title="Рекорды" subtitle="личные" />}
      className="pt-4"
      list={{
        data: records.isError ? [] : (records.data ?? []),
        keyExtractor: (record) => `${record.exerciseId}-${record.date}`,
        renderRow: (record) => <RecordRow record={record} to={exerciseStatsLink(record.exerciseId, { userId, period })} />,
      }}
    >
      <SoftQueryState
        query={records}
        isEmpty={(data) => !data.length}
        empty={{
          title: 'Рекордов пока нет',
          description:
            'Рекорд — когда лучший подход побил все прежние: больше вес или больше повторов на том же весе.',
        }}
      >
        {() => null}
      </SoftQueryState>
    </Screen>
  );
};

export default StatsRecordsPage;
