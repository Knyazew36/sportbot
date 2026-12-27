import { useState } from 'react';
import { View } from 'react-native';
import { TriangleAlert } from 'lucide-react-native';
import { pluralize } from '@front-cmdt/utils/pluralize';

import type { DayToday } from '@sportbot/api/entities/day';
import { planText } from '@sportbot/api/entities/program';

import { routeHref, ROUTES } from '@/shared/config/routes';
import { EXERCISE_FORMS } from '@/shared/lib/plural-forms';
import { Icon } from '@/shared/ui/kit/Icon';
import { Rail, RailItem } from '@/shared/ui/kit/Rail';
import { SectionHead } from '@/shared/ui/kit/SectionHead';
import { SoftLink } from '@/shared/ui/kit/SoftButton';
import { Tile } from '@/shared/ui/kit/Tile';
import { Text, Title } from '@/shared/ui/kit/Typography';
import { ExerciseSheet } from '@/widgets/exercise-sheet/ExerciseSheet';

import { muscleList } from '../model/day-summary';
import { ExtraTile } from './ExtraTile';

// Состав тренировки лентой; тап по упражнению открывает его карточку.
// Упражнение на зону с ограничением помечено знаком (business-tz, 11)
export const ExerciseRail = ({ complex }: { complex: NonNullable<DayToday['complex']> }) => {
  const [opened, setOpened] = useState<{ id: number; name: string } | null>(null);
  const count = complex.exercises.length;

  return (
    <View className="gap-3">
      <SectionHead
        title="Что в тренировке"
        action={
          count ? { label: `Все ${count}`, to: routeHref(ROUTES.TODAY_WORKOUT, { complexId: complex.id }) } : undefined
        }
      />

      {count === 0 ? (
        <Text className="px-inset text-sb-ink/55">В тренировке пока нет упражнений. Добавь их в программе.</Text>
      ) : (
        <View accessibilityLabel={pluralize(count, EXERCISE_FORMS)}>
          <Rail>
            {complex.warmupMinutes ? <ExtraTile title="Разминка" note={`${complex.warmupMinutes} мин`} /> : null}
            {complex.exercises.map((e, i) => (
              <RailItem key={e.id} className="w-[150px]">
                <Tile
                  className="min-h-[148px] grow justify-between gap-3"
                  onPress={() => setOpened({ id: e.exerciseId, name: e.name })}
                >
                  <View className="flex-row items-center justify-between gap-2">
                    <View className="flex-row items-center gap-1.5">
                      <Title size="lg" className="text-sb-blue tabular-nums">
                        {i + 1}
                      </Title>
                      {e.limitedZones.length > 0 && (
                        <View accessible accessibilityLabel={`нагружает ${e.limitedZones.join(', ')}`}>
                          <Icon as={TriangleAlert} className="text-sb-blue size-4" />
                        </View>
                      )}
                    </View>
                    <Text size="sm" medium numberOfLines={1} className="shrink tabular-nums">
                      {planText(e.sets, e.repsMin, e.repsMax, e.measure)}
                    </Text>
                  </View>
                  <View className="gap-1">
                    {e.superset !== null && (
                      <Text size="2xs" className="text-sb-ink/55">
                        суперсет
                      </Text>
                    )}
                    <Title size="sm" numberOfLines={2}>
                      {e.name}
                    </Title>
                    <Text size="2xs" numberOfLines={1} className="text-sb-ink/55">
                      {muscleList(e.muscles)}
                    </Text>
                  </View>
                </Tile>
              </RailItem>
            ))}
            {complex.cardioName ? (
              <ExtraTile
                title={complex.cardioName}
                note={complex.cardioMinutes ? `${complex.cardioMinutes} мин` : 'кардио'}
              />
            ) : null}
          </Rail>
        </View>
      )}

      <ExerciseSheet
        exercise={opened}
        onOpenChange={(open) => !open && setOpened(null)}
        action={
          opened && (
            <SoftLink
              to={{ pathname: ROUTES.EXERCISE, params: { exerciseId: String(opened.id) } }}
              onPress={() => setOpened(null)}
              variant="tonal"
              size="lg"
            >
              Подробнее в справочнике
            </SoftLink>
          )
        }
      />
    </View>
  );
};
