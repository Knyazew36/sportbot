import { useState } from 'react';
import { View } from 'react-native';
import { Pencil } from 'lucide-react-native';
import { pluralize } from '@front-cmdt/utils/pluralize';

import { isPublishable } from '@sportbot/api/entities/program';
import { useMakeNextComplex, useProgram } from '@/shared/local/entities/program';

import { PUBLICATION_STATUS } from '@/features/publish-program/publication-status';
import { PublishSheet } from '@/features/publish-program/PublishSheet';
import { ShowOthers } from '@/features/publish-program/ShowOthers';
import { useIsGuest } from '@/shared/api';
import { routeHref, ROUTES } from '@/shared/config/routes';
import { EXERCISE_FORMS, SET_FORMS, WORKOUT_FORMS } from '@/shared/lib/plural-forms';
import { HeroCard, HeroChip, HeroStat, HeroStats } from '@/shared/ui/kit/HeroCard';
import { SoftLink } from '@/shared/ui/kit/SoftButton';
import { SoftQueryState } from '@/shared/ui/kit/SoftQueryState';
import { Text, Title } from '@/shared/ui/kit/Typography';
import { ComplexQueue } from '@/widgets/complex-queue/ComplexQueue';

import { AddComplexTicket } from './AddComplexTicket';

// Активная программа: синяя карточка с названием и сводкой, очередь комплексов лентой (последняя плитка —
// «добавить»). Свою программу публикуют прямо отсюда, без захода в редактор
export const ActiveProgram = ({ programId }: { programId: number }) => {
  const program = useProgram(programId);
  const [publishing, setPublishing] = useState(false);
  const makeNext = useMakeNextComplex();
  const guest = useIsGuest();

  return (
    <SoftQueryState query={program} rows={3}>
      {(p) => {
        const exercises = p.complexes.reduce((sum, c) => sum + c.exercises.length, 0);
        const sets = p.complexes.reduce((sum, c) => sum + c.exercises.reduce((s, e) => s + e.sets, 0), 0);
        const publishable = !guest && isPublishable(p);

        return (
          <>
            <HeroCard tone="plan" className="mx-gutter">
              <View className="items-start gap-2">
                <Text size="sm" className="opacity-70">
                  Активная программа
                </Text>
                <Title size="2xl" accessibilityRole="header">
                  {p.name}
                </Title>
                {publishable && p.publication !== 'DRAFT' && <HeroChip>{PUBLICATION_STATUS[p.publication].label}</HeroChip>}
                {p.fromFriend && (
                  <Text size="sm" className="opacity-80">
                    от {p.fromFriend}
                  </Text>
                )}
              </View>
              <HeroStats>
                <HeroStat
                  label={pluralize(p.complexes.length, WORKOUT_FORMS, { withCount: false })}
                  value={p.complexes.length}
                />
                <HeroStat label={pluralize(exercises, EXERCISE_FORMS, { withCount: false })} value={exercises} />
                <HeroStat label={pluralize(sets, SET_FORMS, { withCount: false })} value={sets} />
              </HeroStats>
              <SoftLink to={routeHref(ROUTES.PROGRAM, { programId: p.id })} variant="paper" icon={Pencil}>
                Редактировать
              </SoftLink>
            </HeroCard>
            <ComplexQueue
              complexes={p.complexes}
              activeId={p.complexes.find((c) => c.isNext)?.id}
              activeLabel="следующая"
              onPick={(id) => makeNext.mutate(id)}
              pickLabel="Сделать следующей"
              trailing={<AddComplexTicket programId={p.id} count={p.complexes.length} />}
            />
            {!guest && <ShowOthers program={p} onPublish={() => setPublishing(true)} className="px-gutter" />}
            {publishable && <PublishSheet program={p} open={publishing} onOpenChange={setPublishing} />}
          </>
        );
      }}
    </SoftQueryState>
  );
};
