import { useNavigate, useParams, useSearchParams } from 'react-router'

import { useState } from 'react'

import { type ProgramReview, useApproveProgramReview, useProgramReview } from '@sportbot/api/entities/admin'
import { complexLetter, planText, useAllTagGroups } from '@sportbot/api/entities/program'
import { PUBLICATION_STATUS } from '@/features/publish-program/publication-status'
import { ROUTES } from '@/shared/config/paths'
import { List, ListRow } from '@/shared/ui/kit/ListRow'
import { QueryScreen } from '@/shared/ui/kit/QueryScreen'
import { Rise } from '@/shared/ui/kit/Reveal'
import { Screen, StickyFooter } from '@/shared/ui/kit/Screen'
import { TopBar } from '@/shared/ui/kit/ScreenHeader'
import { ScreenSection } from '@/shared/ui/kit/ScreenSection'
import { StatusFromMeta } from '@/shared/ui/kit/StatusBadge'
import { Eyebrow, Poster, Text, Title } from '@/shared/ui/kit/Typography'
import { Button } from '@/shared/ui/shadcn/animate-ui/components/buttons/button'
import { Badge } from '@/shared/ui/shadcn/badge'
import { ExerciseSheet } from '@/widgets/exercise-sheet/ExerciseSheet'

import { PendingTagRow } from './components/PendingTagRow'
import { type ProgramRejectMode, RejectProgramSheet } from './components/RejectProgramSheet'


// Было → стало: у опубликованной программы в каталоге висит одобренный текст, автор прислал новый
const TextChange = ({ label, before, after }: { label: string; before: string | null; after: string | null }) =>
  before === after ? null : (
    <div className='flex flex-col gap-1'>
      <Eyebrow as='p'>{label}</Eyebrow>
      <Text
        tone='muted'
        className='line-through'
      >
        {before || 'пусто'}
      </Text>
      <Text className='border-primary/60 border-l-2 pl-3'>{after || 'пусто'}</Text>
    </div>
  )

const ReviewBody = ({ review: r, onRemove }: { review: ProgramReview; onRemove: () => void }) => {
  const groups = useAllTagGroups()
  const approved = r.tags.filter(t => t.isApproved)
  const pending = r.tags.filter(t => !t.isApproved)
  const editing = r.publication === 'PUBLISHED' && r.textPending
  const [opened, setOpened] = useState<{ id: number; name: string } | null>(null)

  return (
    <>
      <Rise className='px-gutter flex flex-col gap-3'>
        <StatusFromMeta meta={PUBLICATION_STATUS[r.publication]} />
        <Title
          as='h1'
          size='2xl'
          className='hyphens-auto'
        >
          {r.name}
        </Title>
        <Eyebrow as='p'>{r.author ?? 'удалённый пользователь'}</Eyebrow>
        {editing ? (
          <>
            <TextChange
              label='Название'
              before={r.publishedName}
              after={r.name}
            />
            <TextChange
              label='Описание'
              before={r.publishedDescription}
              after={r.description}
            />
          </>
        ) : (
          r.description && <Text tone='soft'>{r.description}</Text>
        )}
        {approved.length > 0 && (
          <div className='flex flex-wrap gap-1.5'>
            {approved.map(t => (
              <Badge key={t.id}>{t.name}</Badge>
            ))}
          </div>
        )}
      </Rise>

      {pending.length > 0 && (
        <ScreenSection
          title='Свои теги автора'
          aside='реши до публикации'
        >
          {pending.map(t => (
            <PendingTagRow
              key={t.id}
              tag={t}
              group={groups.data?.find(g => g.id === t.groupId)}
            />
          ))}
        </ScreenSection>
      )}

      {r.complexes.map((c, i) => (
        <ScreenSection
          key={c.id}
          title={`${complexLetter(i)} · ${c.name}`}
        >
          <List>
            {c.exercises.map((e, j) => (
              <ListRow
                key={e.id}
                className='hover:bg-accent/60 -mx-gutter px-gutter relative transition-colors'
                lead={String(j + 1).padStart(2, '0')}
                title={
                  <button
                    type='button'
                    className='text-left after:absolute after:inset-0'
                    onClick={() => setOpened({ id: e.exerciseId, name: e.name })}
                  >
                    {e.name}
                  </button>
                }
                meta={e.draft ? `${e.muscles} · не проверено, заявка — во вкладке заявок` : e.muscles}
                trail={
                  <Poster
                    as='span'
                    size='sm'
                    className='whitespace-nowrap'
                  >
                    {planText(e.sets, e.repsMin, e.repsMax, e.measure)}
                  </Poster>
                }
              />
            ))}
          </List>
        </ScreenSection>
      ))}

      {/* У опубликованной «Удалить» в футере, в очереди футер занят решением */}
      {r.publication !== 'PUBLISHED' && (
        <div className='px-gutter'>
          <Button
            variant='ghost'
            className='text-destructive w-full'
            onClick={onRemove}
          >
            Удалить программу
          </Button>
        </div>
      )}

      <ExerciseSheet
        exercise={opened}
        onOpenChange={open => !open && setOpened(null)}
      />
    </>
  )
}

// Проверка программы пользователя перед каталогом: текст, теги, состав. Одобрить, отклонить с причиной или снять
const ProgramReviewPage = () => {
  const programId = Number(useParams().programId)
  const navigate = useNavigate()
  const status = useSearchParams()[0].get('status') ?? 'queue'
  const back = `${ROUTES.ADMIN}?tab=programs&status=${status}`
  const review = useProgramReview(programId)
  const approve = useApproveProgramReview()
  const [rejecting, setRejecting] = useState<ProgramRejectMode | null>(null)
  const r = review.data
  const done = () => navigate(back, { replace: true })
  const hasPendingTags = !!r?.tags.some(t => !t.isApproved)

  return (
    <Screen
      header={
        <TopBar
          back={back}
          title={r?.name ?? 'Программа'}
          subtitle={r?.publication === 'PUBLISHED' && !r.textPending ? 'в каталоге' : 'на проверке'}
        />
      }
      footer={
        r &&
        (r.textPending ? (
          <StickyFooter className='flex-nowrap'>
            <Button
              variant='outline'
              size='lg'
              className='flex-1'
              onClick={() => setRejecting('reject')}
            >
              Отклонить
            </Button>
            <Button
              size='lg'
              className='flex-1'
              // Свои теги автора решаются до публикации: сервер иначе откажет
              disabled={approve.isPending || hasPendingTags}
              onClick={() => approve.mutateAsync(r.id).then(done)}
            >
              Опубликовать
            </Button>
          </StickyFooter>
        ) : (
          r.publication === 'PUBLISHED' && (
            <StickyFooter className='flex-nowrap'>
              <Button
                variant='outline'
                size='lg'
                className='flex-1'
                onClick={() => setRejecting('takeDown')}
              >
                Снять из каталога
              </Button>
              <Button
                variant='destructive'
                size='lg'
                className='flex-1'
                onClick={() => setRejecting('remove')}
              >
                Удалить
              </Button>
            </StickyFooter>
          )
        ))
      }
    >
      <QueryScreen query={review}>{data => (
          <ReviewBody
            review={data}
            onRemove={() => setRejecting('remove')}
          />
        )}</QueryScreen>
      {r && (
        <RejectProgramSheet
          program={r}
          mode={rejecting}
          onClose={() => setRejecting(null)}
          onDone={done}
        />
      )}
    </Screen>
  )
}

export default ProgramReviewPage
