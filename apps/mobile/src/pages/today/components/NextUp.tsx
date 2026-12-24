import { router } from 'expo-router';
import { pluralize } from '@front-cmdt/utils/pluralize';

import type { DayToday } from '@sportbot/api/entities/day';
import { complexLetter } from '@sportbot/api/entities/program';

import { routeHref, ROUTES } from '@/shared/config/routes';
import { formatUpcoming } from '@/shared/lib/format';
import { EXERCISE_FORMS } from '@/shared/lib/plural-forms';
import { List, ListRow } from '@/shared/ui/kit/ListRow';
import { Rise } from '@/shared/ui/kit/Reveal';
import { Eyebrow, Poster } from '@/shared/ui/kit/Typography';

type NextUpProps = {
  day: DayToday;
  /** Начало подписи: «следующая», «после паузы» */
  label?: string;
};

// Что дальше — порт NextUp.tsx: ближайший тренировочный день и комплекс по очереди. По нажатию — страница с составом
export const NextUp = ({ day, label = 'следующая' }: NextUpProps) => {
  const next = day.next;
  if (!next) return null;
  const index = day.complexes.findIndex((c) => c.id === next.complexId);
  const heading = `${label}${next.date ? ` — ${formatUpcoming(next.date, day.date)}` : ''}`;

  return (
    <Rise className="px-gutter">
      <Eyebrow>{heading}</Eyebrow>
      <List className="mt-2">
        <ListRow
          className="-mx-gutter px-gutter"
          title={next.complexName}
          meta={`${pluralize(next.exerciseCount, EXERCISE_FORMS)} · по очереди`}
          onPress={() => router.push(routeHref(ROUTES.TODAY_WORKOUT, { complexId: next.complexId }))}
          trail={
            index >= 0 ? (
              <Poster size="2xl" tone="faint">
                {complexLetter(index)}
              </Poster>
            ) : undefined
          }
        />
      </List>
    </Rise>
  );
};
