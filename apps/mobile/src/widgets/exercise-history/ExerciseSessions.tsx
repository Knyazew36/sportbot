import { View } from 'react-native';

import { type ProgressUnit, sessionRestText, sessionSetText } from '@sportbot/api/entities/stats';
import type { WeightMode } from '@sportbot/api/lib/weight-mode';
import { useProgressSessions } from '@/shared/local/entities/stats';

import { formatDate } from '@/shared/lib/format';
import { cn } from '@/shared/lib/utils';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftQueryState } from '@/shared/ui/kit/SoftQueryState';
import { Text, Title } from '@/shared/ui/kit/Typography';

type ExerciseSessionsProps = { exerciseId: number; unit: ProgressUnit; weightMode: WeightMode; userId?: number };

// История тренировок с упражнением — порт widgets/exercise-history/ExerciseSessions.tsx: карточка на тренировку,
// подход — строкой с отдыхом перед ним. Общая для статистики упражнения и шторки «Прошлый раз» на тренировке
export const ExerciseSessions = ({ exerciseId, unit, weightMode, userId }: ExerciseSessionsProps) => {
  const sessions = useProgressSessions(exerciseId, userId);

  return (
    <View className="gap-2">
      <SoftQueryState query={sessions} className="">
        {(data) => (
          <View className="gap-2">
            {data.pages
              .flatMap((page) => page.items ?? [])
              .map((session) => (
                <View key={session.id} className="bg-sb-sheet rounded-tile gap-2 px-2 py-3">
                  <View className="flex-row items-baseline justify-between gap-3 px-2">
                    <Title size="sm" accessibilityRole="header" className="text-sb-ink">
                      {formatDate(session.date, 'd MMMM')}
                    </Title>
                    {session.isRecord || session.superset ? (
                      <Text size="xs" className={session.isRecord ? 'font-sans-bold text-sb-gold' : 'text-sb-ink/55'}>
                        {[session.superset && 'суперсет', session.isRecord && 'рекорд'].filter(Boolean).join(', ')}
                      </Text>
                    ) : null}
                  </View>
                  <View>
                    {session.sets.map((set, index) => (
                      <View
                        key={index}
                        className={cn(
                          'rounded-inner flex-row items-baseline gap-2 px-2 py-1',
                          index === session.bestIndex && 'bg-sb-ink/6',
                        )}
                      >
                        <Text size="xs" className="w-5 text-sb-ink/40 tabular-nums">
                          {index + 1}
                        </Text>
                        <Text size="md" medium={index === session.bestIndex} className="flex-1 text-sb-ink tabular-nums">
                          {sessionSetText(set, unit, weightMode)}
                        </Text>
                        <Text size="xs" className="text-sb-ink/55 tabular-nums">
                          {sessionRestText(set)}
                        </Text>
                      </View>
                    ))}
                  </View>
                </View>
              ))}
          </View>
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
