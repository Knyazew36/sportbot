import { useState } from 'react';

import { useBodyWeightStats } from '@/shared/local/entities/stats';

import { formatDate } from '@/shared/lib/format';
import { SoftTabs } from '@/shared/ui/kit/SoftTabs';
import { Tile } from '@/shared/ui/kit/Tile';
import { Text } from '@/shared/ui/kit/Typography';
import { periodDays, PERIOD_TEXT, PERIODS, type Period } from '@/widgets/stats/periods';
import { SoftStepChart } from '@/widgets/stats/SoftStepChart';

import { weightChange } from '../model/body-weight';

// График веса тела рядом с его записью: это про тело, а не про тренировки, поэтому в профиле, а не в статистике
export const BodyWeightChart = () => {
  const [period, setPeriod] = useState<Period>('quarter');
  const weights = useBodyWeightStats(periodDays(period));
  const points = weights.data ?? [];
  const change = weightChange(points);

  return (
    <Tile className="gap-3">
      <SoftTabs ariaLabel="Период" size="sm" options={PERIODS} value={period} onValueChange={setPeriod} stretch />
      {change != null && (
        <Text size="sm" medium className="px-2">
          {`${change} кг ${PERIOD_TEXT[period]}`}
        </Text>
      )}
      {points.length > 1 ? (
        <SoftStepChart
          data={points.map((p) => ({ label: formatDate(p.date, 'd MMM'), value: p.value }))}
          unit="кг"
          curve="line"
          className="-mx-2"
        />
      ) : (
        <Text size="sm" className="text-sb-ink/55">
          Для графика нужно хотя бы две записи веса за период.
        </Text>
      )}
    </Tile>
  );
};
