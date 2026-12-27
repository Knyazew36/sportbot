import { View } from 'react-native';

import type { DayToday } from '@sportbot/api/entities/day';
import { usePrefetchStatsDays } from '@/shared/local/entities/stats';

import { formatDate } from '@/shared/lib/format';
import { weekdayShort } from '@/shared/lib/weekdays';
import { CaptionLink } from '@/shared/ui/kit/CaptionLink';
import { WeekDots } from '@/shared/ui/kit/WeekDots';
import { ATTENDANCE_LINK } from '@/widgets/stats/links';
import { DAY_MARK, MARK_LABEL } from '@/widgets/stats/marks';

import { weekProgress } from '../model/day-summary';
import { useDaySheet } from '../model/use-day-sheet';
import { DOT_MARK } from '../model/week';
import { StreakDaySheet } from './StreakDaySheet';

// Неделя кружками и строка-сводка со входом в посещения; сделанный день открывает шторку с тренировками
export const TodayWeek = ({ week }: { week: DayToday['week'] }) => {
  const sheet = useDaySheet();
  const { done, planned } = weekProgress(week);
  usePrefetchStatsDays(week.filter((c) => c.mark === 'DONE').map((c) => c.date));

  const days = week.map((c) => ({
    key: c.date,
    label: weekdayShort(c.weekday),
    number: formatDate(c.date, 'd'),
    mark: DOT_MARK[c.mark],
    isToday: c.isToday,
    ariaLabel: `${formatDate(c.date, 'd MMMM')}: ${MARK_LABEL[DAY_MARK[c.mark]].toLowerCase()}`,
    onPress: c.mark === 'DONE' ? () => sheet.openDay(c.date) : undefined,
  }));

  return (
    <View className="gap-2">
      <WeekDots days={days} className="px-inset" />
      <CaptionLink to={ATTENDANCE_LINK}>{planned ? `На неделе ${done} из ${planned}` : 'Неделя без плана'}</CaptionLink>
      <StreakDaySheet open={sheet.open} onOpenChange={sheet.setOpen} date={sheet.date} />
    </View>
  );
};
