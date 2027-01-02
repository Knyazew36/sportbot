import { WindIcon } from 'lucide-react'
import { Link } from 'react-router'

import { suggestedLevel, suggestedPose, type VacuumSession } from '@sportbot/api/entities/vacuum'
import { ROUTES } from '@/shared/config/paths'
import { haptic } from '@/shared/miniapp'
import { SoftLink } from '@/shared/ui/kit/SoftButton'
import { Text, Title } from '@/shared/ui/kit/Typography'
import { POSE_LABEL } from '@/widgets/vacuum/labels'
import { vacuumRunPath } from '@/widgets/vacuum/run-path'

// Вакуум на главной у того, кто уже занимается: противопоказания он видел, поэтому «Начать» сразу открывает занятие
export const VacuumTile = ({ sessions }: { sessions: VacuumSession[] }) => {
  const pose = suggestedPose(sessions)
  const level = suggestedLevel(sessions, pose)

  return (
    <section
      aria-label='Вакуум живота'
      className='bg-sb-sheet rounded-tile mx-3 flex items-center gap-2 p-3'
    >
      <Link
        to={ROUTES.VACUUM}
        className='rounded-inner flex min-w-0 flex-1 items-center gap-3 transition-transform select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--sb-focus,var(--sb-blue)) active:scale-[0.98] motion-reduce:transition-none'
        onClick={haptic.tap}
      >
        <span className='bg-sb-ink/6 flex size-12 shrink-0 items-center justify-center rounded-full'>
          <WindIcon
            className='size-5'
            aria-hidden
          />
        </span>
        <span className='flex min-w-0 flex-col gap-0.5'>
          <Title
            as='span'
            size='md'
          >
            Вакуум
          </Title>
          <Text
            as='span'
            size='xs'
            className='text-sb-ink/55'
          >
            Уровень {level}, {POSE_LABEL[pose]}
          </Text>
        </span>
      </Link>
      <SoftLink
        to={vacuumRunPath(level, pose)}
        variant='primary'
        size='sm'
      >
        Начать
      </SoftLink>
    </section>
  )
}
