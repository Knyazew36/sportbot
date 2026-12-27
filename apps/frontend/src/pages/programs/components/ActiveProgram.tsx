import { PencilIcon } from 'lucide-react'

import { useState } from 'react'

import { isPublishable, useMakeNextComplex, useProgram, queueOf } from '@sportbot/api/entities/program'
import { PUBLICATION_STATUS } from '@/features/publish-program/publication-status'
import { buildPath, ROUTES } from '@/shared/config/paths'
import { HeroCard, HeroChip, HeroStat, HeroStats } from '@/shared/ui/kit/HeroCard'
import { QueryScreen } from '@/shared/ui/kit/QueryScreen'
import { SoftLink } from '@/shared/ui/kit/SoftButton'
import { Poster, Text } from '@/shared/ui/kit/Typography'
import { ComplexQueue } from '@/widgets/complex-queue/ComplexQueue'

import { AddComplexTicket } from './AddComplexTicket'

import { PublishSheet } from '@/features/publish-program/PublishSheet'
import { ShowOthers } from '@/features/publish-program/ShowOthers'
import { pluralize } from '@front-cmdt/utils/pluralize'
import { EXERCISE_FORMS, SET_FORMS, WORKOUT_FORMS } from '@/shared/lib/plural-forms'

// Активная программа: синяя карточка с названием и сводкой, очередь комплексов лентой (последняя плитка —
// «добавить»). Плитка открывает состав комплекса в шторке. Свою программу публикуют прямо отсюда, без захода в редактор
export const ActiveProgram = ({ programId }: { programId: number }) => {
  const program = useProgram(programId)
  const [publishing, setPublishing] = useState(false)
  const makeNext = useMakeNextComplex()

  return (
    <QueryScreen
      query={program}
      rows={3}
    >
      {p => {
        const exercises = p.complexes.reduce((sum, c) => sum + c.exercises.length, 0)
        const sets = p.complexes.reduce((sum, c) => sum + c.exercises.reduce((s, e) => s + e.sets, 0), 0)
        const publishable = isPublishable(p)
        return (
          <>
            <HeroCard
              tone='plan'
              className='mx-gutter'
            >
              <div className='flex min-w-0 flex-col items-start gap-2'>
                <Text
                  size='sm'
                  className='opacity-70'
                >
                  Активная программа
                </Text>
                <Poster
                  as='h2'
                  size='xl'
                  className='w-full hyphens-auto wrap-break-word'
                >
                  {p.name}
                </Poster>
                {publishable && p.publication !== 'DRAFT' && (
                  <HeroChip>{PUBLICATION_STATUS[p.publication].label}</HeroChip>
                )}
                {p.fromFriend && (
                  <Text
                    size='sm'
                    className='opacity-80'
                  >
                    от {p.fromFriend}
                  </Text>
                )}
              </div>
              <HeroStats>
                <HeroStat
                  label={pluralize(queueOf(p.complexes).length, WORKOUT_FORMS, { withCount: false })}
                  value={queueOf(p.complexes).length}
                />
                <HeroStat
                  label={pluralize(exercises, EXERCISE_FORMS, { withCount: false })}
                  value={exercises}
                />
                <HeroStat
                  label={pluralize(sets, SET_FORMS, { withCount: false })}
                  value={sets}
                />
              </HeroStats>
              <SoftLink
                to={buildPath(ROUTES.PROGRAM, { programId: p.id })}
                variant='paper'
                className='w-full'
              >
                <PencilIcon aria-hidden />
                Редактировать
              </SoftLink>
            </HeroCard>
            <ComplexQueue
              complexes={p.complexes}
              activeId={p.complexes.find(c => c.isNext)?.id}
              activeLabel='следующая'
              onPick={id => makeNext.mutate(id)}
              pickLabel='Сделать следующей'
              trailing={
                <AddComplexTicket
                  programId={p.id}
                  count={queueOf(p.complexes).length}
                />
              }
            />
            <ShowOthers
              program={p}
              onPublish={() => setPublishing(true)}
              className='px-gutter'
            />
            {publishable && (
              <PublishSheet
                program={p}
                open={publishing}
                onOpenChange={setPublishing}
              />
            )}
          </>
        )
      }}
    </QueryScreen>
  )
}
