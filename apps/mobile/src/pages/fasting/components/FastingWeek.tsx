import { View } from 'react-native';

import { dayKeyOf, type Fasting, fastingStreak, fastingWeek, formatFastDuration } from '@sportbot/api/entities/fasting';

import { capitalize, formatDate } from '@/shared/lib/format';
import { Tile } from '@/shared/ui/kit/Tile';
import { Text, Title } from '@/shared/ui/kit/Typography';
import { type WeekDot, WeekDots } from '@/shared/ui/kit/WeekDots';

// Неделя кружками: какие дни засчитаны. Отрезок не в зачёте — серый крестик, день без записи — просто число
export const FastingWeek = ({ data, now }: { data: Fasting; now: number }) => {
  const today = dayKeyOf(now);
  const streak = fastingStreak(data.settings, data.fasts, today);
  const days: WeekDot[] = fastingWeek(data.fasts, today, data.settings.fastMinutes).map((day) => {
    const isToday = day.date === today;
    const title = formatDate(day.date, 'EEEE, d MMMM');
    return {
      key: day.date,
      label: capitalize(formatDate(day.date, 'EEEEEE')),
      number: formatDate(day.date, 'd'),
      mark: day.completed ? 'done' : day.minutes > 0 ? 'missed' : isToday ? 'plan' : 'rest',
      isToday,
      ariaLabel: day.completed
        ? `${title}: цель взята, ${formatFastDuration(day.minutes)}`
        : day.skipped
          ? `${title}: не в зачёте`
          : day.minutes > 0
          ? `${title}: ${formatFastDuration(day.minutes)} из ${formatFastDuration(day.targetMinutes)}`
          : `${title}: записей нет`,
    };
  });

  return (
    <Tile className="mx-3 gap-4">
      <View className="flex-row items-baseline justify-between gap-3 px-1">
        <Title size="md" accessibilityRole="header">
          Эта неделя
        </Title>
        <Text size="xs" className="text-sb-ink/55">
          {streak.mode === 'WEEKLY' ? `${streak.weekDone} из ${streak.weekGoal} дней` : `засчитано: ${streak.weekDone}`}
        </Text>
      </View>
      <WeekDots days={days} doneClassName="bg-sb-fast" />
    </Tile>
  );
};
