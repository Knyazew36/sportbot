import { pluralize } from '@front-cmdt/utils/pluralize';

import type { DayToday } from '@sportbot/api/entities/day';

import { EXERCISE_FORMS, SET_FORMS } from '@/shared/lib/plural-forms';
import { TrainingArt } from '@/shared/ui/kit/art-skia/TrainingArt';
import { Rise } from '@/shared/ui/kit/Reveal';
import { Eyebrow, Text, Title } from '@/shared/ui/kit/Typography';

type ComplexPosterProps = {
  complex: NonNullable<DayToday['complex']>;
  complexes: DayToday['complexes'];
};

// Шапка тренировки дня — порт ComplexPoster.tsx: место в очереди, название и объём, под ней сцена с гирей
export const ComplexPoster = ({ complex, complexes }: ComplexPosterProps) => {
  const index = complexes.findIndex((c) => c.id === complex.id);
  const sets = complex.exercises.reduce((sum, e) => sum + e.sets, 0);

  return (
    <Rise className="px-gutter pt-2">
      <Eyebrow>{`${complex.byQueue ? 'Сегодня' : 'Вне очереди'} · ${index + 1} из ${complexes.length}`}</Eyebrow>
      <Title size="3xl" className="mt-1">
        {complex.name}
      </Title>
      <Text size="sm" tone="muted" className="mt-1">
        {pluralize(complex.exercises.length, EXERCISE_FORMS)} · {pluralize(sets, SET_FORMS)}
      </Text>
      <TrainingArt className="-mx-gutter mt-2 w-auto" />
    </Rise>
  );
};
