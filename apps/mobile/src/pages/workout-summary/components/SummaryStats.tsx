import { View } from 'react-native';
import { pluralize } from '@front-cmdt/utils/pluralize';

import { type WorkoutSummary } from '@sportbot/api/entities/workout';

import { EXERCISE_FORMS, SET_FORMS } from '@/shared/lib/plural-forms';
import { StatTiles } from '@/shared/ui/kit/StatTiles';
import { Text } from '@/shared/ui/kit/Typography';

// Объём тренировки. Серия — в шапке, здесь не повторяется
export const SummaryStats = ({ summary }: { summary: WorkoutSummary }) => (
  <View className="px-gutter gap-3">
    <StatTiles
      items={[
        { label: pluralize(summary.sets, SET_FORMS, { withCount: false }), value: summary.sets },
        {
          label: pluralize(summary.exercisesTotal, EXERCISE_FORMS, { withCount: false }),
          value: `${summary.exercisesDone}/${summary.exercisesTotal}`,
        },
        ...(summary.tonnage > 0 ? [{ label: 'кг поднято', value: summary.tonnage.toLocaleString('ru-RU') }] : []),
      ]}
    />
    {summary.cardioName && (
      <Text size="sm" className="px-2 text-sb-ink/55">
        Кардио в конце: {summary.cardioName}
        {summary.cardioMinutes ? `, ${summary.cardioMinutes} мин` : ''}
      </Text>
    )}
  </View>
);
