import { View } from 'react-native';
import { ChevronRight } from 'lucide-react-native';
import { pluralize } from '@front-cmdt/utils/pluralize';

import type { DayToday } from '@sportbot/api/entities/day';

import { routeHref, ROUTES } from '@/shared/config/routes';
import { formatUpcoming } from '@/shared/lib/format';
import { EXERCISE_FORMS } from '@/shared/lib/plural-forms';
import { Icon } from '@/shared/ui/kit/Icon';
import { Tile } from '@/shared/ui/kit/Tile';
import { Text, Title } from '@/shared/ui/kit/Typography';

// Что дальше: ближайший тренировочный день и тренировка по очереди, по нажатию — состав
export const NextUpTile = ({ day }: { day: DayToday }) => {
  const next = day.next;
  if (!next?.date) return null;

  return (
    <Tile
      to={routeHref(ROUTES.TODAY_WORKOUT, { complexId: next.complexId })}
      className="mx-gutter flex-row items-center gap-3"
    >
      <View className="min-w-0 flex-1 gap-0.5">
        <Text size="xs" className="text-sb-ink/55">
          {day.state === 'PAUSE' ? 'После паузы' : 'Следующая'}, {formatUpcoming(next.date, day.date)}
        </Text>
        <Title size="md">{next.complexName}</Title>
        <Text size="xs" className="text-sb-ink/55">
          {pluralize(next.exerciseCount, EXERCISE_FORMS)}
        </Text>
      </View>
      <Icon as={ChevronRight} className="text-sb-ink/35 size-5" />
    </Tile>
  );
};
