import { View } from 'react-native';

import { type ProgressUnit, sessionRestsText, sessionSetText } from '@sportbot/api/entities/stats';
import type { WeightMode } from '@sportbot/api/lib/weight-mode';
import { useProgressSessions } from '@/shared/local/entities/stats';

import { formatDate } from '@/shared/lib/format';
import { cn } from '@/shared/lib/utils';
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftQueryState } from '@/shared/ui/kit/SoftQueryState';
import { Text } from '@/shared/ui/kit/Typography';

type ExerciseSessionsProps = { exerciseId: number; unit: ProgressUnit; weightMode: WeightMode; userId?: number };

// История тренировок с упражнением — порт widgets/exercise-history/ExerciseSessions.tsx: подходы, лучший,
// рекорд и отдых под подходами. Общая для статистики упражнения и шторки «Прошлый раз» на тренировке
export const ExerciseSessions = ({ exerciseId, unit, weightMode, userId }: ExerciseSessionsProps) => {
  const sessions = useProgressSessions(exerciseId, userId);

  return (
    <View className="gap-2">
      <SoftQueryState query={sessions} className="">
        {(data) => (
          <RowGroup>
            {data.pages
              .flatMap((page) => page.items ?? [])
              .map((session) => {
                const rests = sessionRestsText(session.sets);
                return (
                  <Row
                    key={session.id}
                    title={formatDate(session.date, 'd MMMM')}
                    trail={
                      session.isRecord ? (
                        <Text size="xs" className="font-sans-bold text-sb-gold">
                          {session.superset ? 'суперсет, рекорд' : 'рекорд'}
                        </Text>
                      ) : session.superset ? (
                        <Text size="xs" className="text-sb-ink/55">
                          суперсет
                        </Text>
                      ) : undefined
                    }
                    meta={
                      <View className="gap-1">
                        <View className="flex-row flex-wrap gap-x-3">
                          {session.sets.map((set, index) => (
                            <Text
                              key={index}
                              size="sm"
                              medium={index === session.bestIndex}
                              className={cn('tabular-nums', index === session.bestIndex ? 'text-sb-ink' : 'text-sb-ink/55')}
                            >
                              {sessionSetText(set, unit, weightMode)}
                            </Text>
                          ))}
                        </View>
                        {rests ? (
                          <Text size="xs" className="text-sb-ink/55 tabular-nums">
                            {rests}
                          </Text>
                        ) : null}
                      </View>
                    }
                  />
                );
              })}
          </RowGroup>
        )}
      </SoftQueryState>
      {sessions.hasNextPage ? (
        <SoftButton variant="tonal" size="lg" loading={sessions.isFetchingNextPage} onPress={() => void sessions.fetchNextPage()}>
          Показать ещё
        </SoftButton>
      ) : null}
    </View>
  );
};
