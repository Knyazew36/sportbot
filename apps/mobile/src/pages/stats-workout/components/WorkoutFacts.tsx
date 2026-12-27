import { View } from 'react-native';
import type { Href } from 'expo-router';
import { Pencil } from 'lucide-react-native';
import { pluralize } from '@front-cmdt/utils/pluralize';

import { type WorkoutSummary } from '@sportbot/api/entities/workout';

import { EXERCISE_FORMS, SET_FORMS } from '@/shared/lib/plural-forms';
import { SoftLink } from '@/shared/ui/kit/SoftButton';
import { StatTiles } from '@/shared/ui/kit/StatTiles';
import { Tile } from '@/shared/ui/kit/Tile';
import { Text } from '@/shared/ui/kit/Typography';

type WorkoutFactsProps = {
  summary: WorkoutSummary;
  editTo: Href;
};

export const WorkoutFacts = ({ summary, editTo }: WorkoutFactsProps) => (
  <View className="gap-3">
    <StatTiles
      className="px-gutter"
      items={[
        { label: pluralize(summary.sets, SET_FORMS, { withCount: false }), value: summary.sets },
        {
          label: pluralize(summary.exercisesTotal, EXERCISE_FORMS, { withCount: false }),
          value: `${summary.exercisesDone}/${summary.exercisesTotal}`,
        },
        { label: 'минут', value: summary.minutes },
      ]}
    />
    {(summary.tonnage > 0 || summary.cardioName) && (
      <Tile className="mx-gutter gap-1">
        {summary.tonnage > 0 && (
          <Text size="sm">
            Поднято за тренировку: {summary.tonnage.toLocaleString('ru-RU')} кг
            {summary.tonnageRecord && `, рекорд, было ${summary.tonnageRecord.previous.toLocaleString('ru-RU')} кг`}
          </Text>
        )}
        {summary.cardioName && (
          <Text size="sm">
            Кардио в конце: {summary.cardioName}
            {summary.cardioMinutes ? `, ${summary.cardioMinutes} мин` : ''}
          </Text>
        )}
      </Tile>
    )}
    {summary.sets > 0 && (
      <View className="px-gutter">
        <SoftLink to={editTo} variant="tonal" size="lg" icon={Pencil}>
          Исправить подходы
        </SoftLink>
      </View>
    )}
  </View>
);
