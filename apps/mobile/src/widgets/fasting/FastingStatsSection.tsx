import { useState } from 'react';

import {
  averageFastMinutes,
  dayKeyOf,
  type Fasting,
  fastingDays,
  fastingStreak,
  formatFastDuration,
} from '@sportbot/api/entities/fasting';

import { formatDate } from '@/shared/lib/format';
import { SoftSection } from '@/shared/ui/kit/SoftSection';
import { StatTiles } from '@/shared/ui/kit/StatTiles';
import { Tile } from '@/shared/ui/kit/Tile';
import { Text } from '@/shared/ui/kit/Typography';
import { SoftBarTrend } from '@/widgets/stats/SoftBarTrend';

const DAYS = 14;

const hours = (minutes: number) => Math.round((minutes / 60) * 10) / 10;
const formatHours = (value: number) => value.toLocaleString('ru-RU', { maximumFractionDigits: 1 });

// Итоги голодания: серия по выбранному правилу, среднее и часы по дням за две недели.
// Бледный столбец — цель дня, цветной — сколько вышло
export const FastingStatsSection = ({ data }: { data: Fasting }) => {
  // День фиксируем при открытии: экран не живёт через полночь, а чистый рендер не должен читать часы
  const [today] = useState(() => dayKeyOf(Date.now()));
  const streak = fastingStreak(data.settings, data.fasts, today);
  const average = averageFastMinutes(data.fasts);
  const days = fastingDays(data.fasts, today, DAYS, data.settings.fastMinutes);
  const recorded = days.filter((day) => day.minutes > 0).length;
  // Сегодняшний день обычно ещё пуст — открываем график на последнем дне с записью
  const lastRecorded = days.findLastIndex((day) => day.minutes > 0);
  const unit = streak.mode === 'WEEKLY' ? 'нед' : 'дн';

  return (
    <SoftSection
      title="Итоги"
      aside={streak.mode === 'WEEKLY' ? `серия — недели по ${streak.weekGoal} дн. из 7` : 'серия — дни подряд'}
    >
      <StatTiles
        items={[
          { value: streak.current, unit, label: 'серия' },
          { value: streak.best, unit, label: 'лучшая' },
          {
            value: average == null ? '—' : formatHours(hours(average)),
            unit: average == null ? undefined : 'ч',
            label: 'в среднем',
          },
        ]}
      />
      <Tile className="gap-3">
        {recorded > 1 ? (
          <SoftBarTrend
            tone="fast"
            label="Часы без еды по дням"
            unit="ч"
            hint="нажми на день"
            format={formatHours}
            initial={lastRecorded}
            data={days.map((day) => ({
              label: formatDate(day.date, 'd MMM'),
              title: `${formatDate(day.date, 'EEEEEE, d MMM')} · цель ${formatFastDuration(day.targetMinutes)}`,
              head: day.minutes > 0 ? formatFastDuration(day.minutes) : 'нет записи',
              value: hours(day.minutes),
              cap: hours(day.targetMinutes),
              pending: day.date === today && !day.completed,
            }))}
          />
        ) : (
          <Text size="sm" className="text-sb-ink/55">
            График по дням появится после двух законченных интервалов.
          </Text>
        )}
      </Tile>
    </SoftSection>
  );
};
