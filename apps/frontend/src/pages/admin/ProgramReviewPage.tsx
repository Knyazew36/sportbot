import { useNavigate, useParams, useSearchParams } from 'react-router'

import { useState } from 'react'

import { useApproveProgramReview, useProgramReview } from '@sportbot/api/entities/admin'
import { ROUTES } from '@/shared/config/paths'
import { QueryScreen } from '@/shared/ui/kit/QueryScreen'
import { Screen, StickyFooter } from '@/shared/ui/kit/Screen'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar'

import { type ProgramRejectMode, RejectProgramSheet } from './components/RejectProgramSheet'
import { ReviewBody } from './components/ReviewBody'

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
        <SoftTopBar
          sticky
          backTo={back}
          title={r?.name ?? 'Программа'}
          subtitle={r?.publication === 'PUBLISHED' && !r.textPending ? 'в каталоге' : 'на проверке'}
        />
      }
      footer={
        r &&
        (r.textPending ? (
          <StickyFooter className='flex-nowrap'>
            <SoftButton
              variant='tonal'
              size='lg'
              className='flex-1'
              onClick={() => setRejecting('reject')}
            >
              Отклонить
            </SoftButton>
            <SoftButton
              variant='primary'
              size='lg'
              className='flex-1'
              // Свои теги автора решаются до публикации: сервер иначе откажет
              disabled={approve.isPending || hasPendingTags}
              onClick={() => approve.mutateAsync(r.id).then(done)}
            >
              Опубликовать
            </SoftButton>
          </StickyFooter>
        ) : (
          r.publication === 'PUBLISHED' && (
            <StickyFooter className='flex-nowrap'>
              <SoftButton
                variant='tonal'
                size='lg'
                className='flex-1 px-3'
                onClick={() => setRejecting('takeDown')}
              >
                Снять из каталога
              </SoftButton>
              <SoftButton
                variant='danger'
                size='lg'
                className='flex-1'
                onClick={() => setRejecting('remove')}
              >
                Удалить
              </SoftButton>
            </StickyFooter>
          )
        ))
      }
      className='gap-6 pt-4'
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
