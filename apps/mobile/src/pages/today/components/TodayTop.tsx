import { View } from 'react-native';
import { pluralize } from '@front-cmdt/utils/pluralize';

import type { DayToday } from '@sportbot/api/entities/day';

import { capitalize, formatDate } from '@/shared/lib/format';
import { DAY_FORMS } from '@/shared/lib/plural-forms';
import { StreakPill } from '@/shared/ui/kit/StreakPill';
import { Text, Title } from '@/shared/ui/kit/Typography';
import { ATTENDANCE_LINK } from '@/widgets/stats/links';

import { todayHeading } from '../model/day-summary';
import { TodayWeek } from './TodayWeek';

// Верх главной: что за день, серия и ход недели
export const TodayTop = ({ day, finishQueued }: { day: DayToday; finishQueued: boolean }) => (
  <View className="gap-5">
    <View className="px-inset flex-row items-start justify-between gap-3">
      <View className="min-w-0 flex-1 gap-1">
        <Text size="sm" className="text-sb-ink/55">
          {capitalize(formatDate(day.date, 'EEEE, d MMMM'))}
        </Text>
        <Title size="2xl" accessibilityRole="header" className="text-sb-ink">
          {todayHeading(day, finishQueued)}
        </Title>
      </View>
      {day.streak.current > 0 && (
        <StreakPill
          count={day.streak.current}
          to={ATTENDANCE_LINK}
          ariaLabel={`Серия: ${pluralize(day.streak.current, DAY_FORMS)} подряд`}
        />
      )}
    </View>
    <TodayWeek week={day.week} />
  </View>
);
