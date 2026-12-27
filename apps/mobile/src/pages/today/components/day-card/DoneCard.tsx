import { View } from 'react-native';
import { ArrowRight } from 'lucide-react-native';
import { pluralize } from '@front-cmdt/utils/pluralize';

import type { DayToday } from '@sportbot/api/entities/day';
import { useWorkoutSummary } from '@/shared/local/entities/workout';

import { routeHref, ROUTES } from '@/shared/config/routes';
import { DAY_FORMS, EXERCISE_OF_FORMS, SET_FORMS, WORKOUT_FORMS } from '@/shared/lib/plural-forms';
import { HeroCard, HeroChip, HeroStat, HeroStats } from '@/shared/ui/kit/HeroCard';
import { SoftLink } from '@/shared/ui/kit/SoftButton';
import { SoftQueryState } from '@/shared/ui/kit/SoftQueryState';
import { Tile } from '@/shared/ui/kit/Tile';
import { Text, Title } from '@/shared/ui/kit/Typography';

import { streakNote } from '../../model/streak';

// Цифры сегодняшней тренировки. Пока грузятся — пусто, чтобы карточка не мигала скелетом
const DoneStats = ({ workoutId }: { workoutId: number }) => {
  const summary = useWorkoutSummary(workoutId);
  if (summary.isPending) return null;
  // Ошибка — на своей плитке: чернила состояния на чернильной карточке не читаются
  if (summary.isError)
    return (
      <Tile>
        <SoftQueryState query={summary} className="">
          {() => null}
        </SoftQueryState>
      </Tile>
    );

  const s = summary.data!;
  if (!s.sets)
    return (
      <Text size="sm" className="opacity-70">
        Засчитано без записи подходов, по плану.
      </Text>
    );

  return (
    <View className="gap-3">
      <HeroStats>
        <HeroStat value={s.minutes} label="мин" />
        <HeroStat value={s.sets} label={pluralize(s.sets, SET_FORMS, { withCount: false })} />
        <HeroStat value={s.exercisesDone} label={`из ${pluralize(s.exercisesTotal, EXERCISE_OF_FORMS)}`} />
      </HeroStats>
      {s.tonnage > 0 && (
        <Text size="sm" className="opacity-70">
          Поднято за тренировку: {s.tonnage.toLocaleString('ru-RU')} кг
        </Text>
      )}
    </View>
  );
};

// Засчитано: серия крупно, цифры тренировки и переход в журнал
export const DoneCard = ({ day }: { day: DayToday }) => (
  <HeroCard tone="done" className="mx-gutter">
    <HeroChip>
      {day.workoutsToday > 1 ? `${pluralize(day.workoutsToday, WORKOUT_FORMS)} сегодня` : 'Тренировка засчитана'}
    </HeroChip>
    <View className="gap-2">
      <Title size="3xl" accessibilityRole="header">
        {pluralize(day.streak.current, DAY_FORMS)} подряд
      </Title>
      <Text className="opacity-70">{streakNote(day.streak)}</Text>
    </View>
    {/* Без тренировки — день отмечен исправлением «тренировка была» */}
    {day.workout && (
      <>
        <DoneStats workoutId={day.workout.id} />
        <SoftLink
          to={routeHref(ROUTES.WORKOUT_SUMMARY, { workoutId: day.workout.id })}
          variant="paper"
          size="lg"
          iconRight={ArrowRight}
        >
          Журнал тренировки
        </SoftLink>
      </>
    )}
  </HeroCard>
);
