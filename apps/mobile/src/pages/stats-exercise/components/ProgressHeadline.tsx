import { View } from 'react-native';

import { deltaText, setText, type StatsProgress, type StatsProgressItem } from '@sportbot/api/entities/stats';

import { Tile } from '@/shared/ui/kit/Tile';
import { Poster, Text } from '@/shared/ui/kit/Typography';

const STATUS: Record<StatsProgressItem['status'], string | null> = {
  growing: null,
  flat: 'без изменений',
  stalled: 'стоит 3 недели',
  idle: null,
};

type Point = StatsProgress['points'][number];

const topOf = (points: Point[]) =>
  points.reduce((top, point) =>
    point.weight !== top.weight ? (point.weight > top.weight ? point : top) : point.reps > top.reps ? point : top,
  );

type ProgressHeadlineProps = {
  summary: StatsProgressItem;
  points: Point[];
  /** За период упражнение было только в суперсете */
  supersetOnly: boolean;
  periodText: string;
};

export const ProgressHeadline = ({ summary, points, supersetOnly, periodText }: ProgressHeadlineProps) => {
  const best = points.length ? topOf(points) : summary.best;
  const delta = deltaText(summary.delta, summary.deltaUnit);
  const status = STATUS[summary.status];

  return (
    <Tile className="mx-gutter gap-2">
      <Text size="sm" className="text-sb-ink/55">
        {points.length ? `Лучший подход ${periodText}` : 'Лучший подход за всё время'}
      </Text>
      <Poster size="3xl" numeric fit className="py-1 normal-case">
        {setText(best, summary.unit, summary.weightMode)}
      </Poster>
      <View>
        {delta ? (
          <Text size="lg" medium className={summary.delta > 0 ? 'text-sb-blue' : 'text-sb-ink'}>
            {delta} {periodText}
          </Text>
        ) : (
          <Text size="sm" className="text-sb-ink/55">
            {points.length
              ? `${periodText} ${status ?? 'без изменений'}`
              : `${periodText} ${supersetOnly ? 'только в суперсете' : 'не делали'}`}
          </Text>
        )}
        {delta && status && (
          <Text size="sm" className="text-sb-ink/55">
            {status}
          </Text>
        )}
      </View>
    </Tile>
  );
};
