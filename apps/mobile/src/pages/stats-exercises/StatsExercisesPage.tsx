import { useState } from 'react';
import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';

import { useMuscleLoad, useProgressList } from '@/shared/local/entities/stats';

import { useDebouncedValue } from '@/shared/lib/hooks/use-debounced-value';
import { Chip, ChipRow } from '@/shared/ui/kit/Chip';
import { Screen } from '@/shared/ui/kit/Screen';
import { SoftQueryState } from '@/shared/ui/kit/SoftQueryState';
import { SoftSearchField } from '@/shared/ui/kit/SoftSearchField';
import { SoftTabs } from '@/shared/ui/kit/SoftTabs';
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar';
import { exerciseStatsLink, statsHome } from '@/widgets/stats/links';
import { PeriodBar } from '@/widgets/stats/PeriodBar';
import { periodDays, usePeriod } from '@/widgets/stats/periods';
import { ProgressRow } from '@/widgets/stats/ProgressRow';

import { CHIP_ALL, type Status, STATUSES } from './model/statuses';

const StatsExercisesPage = () => {
  const params = useLocalSearchParams<{ userId?: string; muscle?: string }>();
  const userId = Number(params.userId) || undefined;
  const muscleId = Number(params.muscle) || undefined;
  const [period] = usePeriod();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<Status>(CHIP_ALL);
  const query = useDebouncedValue(search.trim());
  const muscles = useMuscleLoad(4, userId);
  const list = useProgressList(
    {
      days: periodDays(period),
      filter_muscle: muscleId,
      filter_status: status === CHIP_ALL ? undefined : status,
      search: query || undefined,
    },
    userId,
  );

  const setMuscle = (value: string) => router.setParams({ muscle: value === CHIP_ALL ? undefined : value });

  return (
    <Screen
      refreshable
      header={
        <SoftTopBar
          onBack={() => router.dismissTo(statsHome(userId, period, muscleId ? 'muscles' : undefined))}
          title="Упражнения"
          subtitle="прогресс за период"
        />
      }
      className="gap-3 pt-4"
      list={{
        data: list.isError ? [] : (list.data ?? []),
        keyExtractor: (item) => String(item.id),
        renderRow: (item) => <ProgressRow item={item} to={exerciseStatsLink(item.id, { userId, period })} />,
      }}
    >
      <PeriodBar />
      <View className="px-gutter gap-3">
        <SoftSearchField value={search} onValueChange={setSearch} />
        <SoftTabs stretch size="sm" ariaLabel="Статус" options={STATUSES} value={status} onValueChange={setStatus} />
      </View>
      {muscles.data?.length ? (
        <ChipRow>
          <Chip selected={!muscleId} onPress={() => setMuscle(CHIP_ALL)}>
            Все
          </Chip>
          {muscles.data.map((muscle) => (
            <Chip
              key={muscle.muscleId}
              selected={muscle.muscleId === muscleId}
              // Повторное нажатие снимает фильтр
              onPress={() => setMuscle(muscle.muscleId === muscleId ? CHIP_ALL : String(muscle.muscleId))}
            >
              {muscle.name}
            </Chip>
          ))}
        </ChipRow>
      ) : null}
      <SoftQueryState
        query={list}
        isEmpty={(data) => !data.length}
        empty={{
          title: 'Ничего не нашлось',
          description: 'Прогресс появится, когда на тренировке будут записаны подходы.',
        }}
      >
        {() => null}
      </SoftQueryState>
    </Screen>
  );
};

export default StatsExercisesPage;
