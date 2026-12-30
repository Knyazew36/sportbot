import { View } from 'react-native';
import { X } from 'lucide-react-native';
import { pluralize } from '@front-cmdt/utils/pluralize';

import type { DayToday } from '@sportbot/api/entities/day';
import { useDiscardWorkout } from '@/shared/local/entities/workout';

import { ROUTES } from '@/shared/config/routes';
import { EXERCISE_OF_FORMS } from '@/shared/lib/plural-forms';
import { ConfirmAction } from '@/shared/ui/kit/ConfirmAction';
import { HeroCard } from '@/shared/ui/kit/HeroCard';
import { KeyLink } from '@/shared/ui/kit/KeyButton';
import { SegmentBar } from '@/shared/ui/kit/SegmentBar';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { Poster, Text } from '@/shared/ui/kit/Typography';

// Тренировка идёт: начата в боте или приложении, продолжается где удобно (frontend-tz, 4.1)
export const WorkCard = ({ workout }: { workout: NonNullable<DayToday['workout']> }) => {
  const discard = useDiscardWorkout();

  return (
    <>
      <HeroCard tone="work" className="mx-gutter">
        <View className="gap-3">
          <Text size="sm" className="opacity-70">
            {workout.complexName}
          </Text>
          <View className="flex-row flex-wrap items-end gap-x-3 gap-y-1">
            <Poster size="4xl" numeric>
              {String(workout.done)}
            </Poster>
            <Text size="lg" medium className="pb-1">
              из {pluralize(workout.total, EXERCISE_OF_FORMS)}
            </Text>
          </View>
          <SegmentBar total={workout.total} done={workout.done} />
        </View>
        <KeyLink to={ROUTES.WORKOUT} tone="ink">
          Продолжить
        </KeyLink>
      </HeroCard>

      {/* Отмена — как «Отменить» в боте: тренировка удаляется, очередь тренировок не сдвигается */}
      <View className="px-gutter">
        <ConfirmAction
          trigger={<SoftButton variant="danger" icon={X} />}
          title="Отменить тренировку?"
          description={
            workout.done
              ? `Записанные подходы (${workout.done} из ${pluralize(workout.total, EXERCISE_OF_FORMS)}) удалятся. Очередь тренировок не сдвинется.`
              : 'Тренировка удалится, очередь тренировок не сдвинется.'
          }
          confirmLabel="Отменить тренировку"
          quiet
          onConfirm={() => discard.mutateAsync(workout.id)}
        >
          Отменить тренировку
        </ConfirmAction>
      </View>
    </>
  );
};
