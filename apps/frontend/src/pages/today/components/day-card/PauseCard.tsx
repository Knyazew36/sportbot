import { PauseIcon } from 'lucide-react'

import type { DayToday } from '@sportbot/api/entities/day'
import { useEndPause } from '@sportbot/api/entities/pause'
import { buildPath, ROUTES } from '@/shared/config/paths'
import { formatDate } from '@/shared/lib/format'
import { HeroCard } from '@/shared/ui/kit/HeroCard'
import { IconBadge } from '@/shared/ui/kit/IconBadge'
import { SoftButton, SoftLink } from '@/shared/ui/kit/SoftButton'
import { Text, Title } from '@/shared/ui/kit/Typography'

// Пауза: бот молчит, серия заморожена. Срок вышел — вопрос «Возвращаемся?» (business-tz, 8.5)
export const PauseCard = ({ pause }: { pause: NonNullable<DayToday['pause']> }) => {
  const end = useEndPause()

  if (pause.expired) {
    return (
      <HeroCard
        tone='calm'
        className='mx-3'
      >
        <Title
          as='h2'
          size='2xl'
        >
          Возвращаемся?
        </Title>
        <div className='grid grid-cols-2 gap-2.5'>
          <SoftButton
            variant='primary'
            size='lg'
            disabled={end.isPending}
            onClick={() => end.mutate()}
          >
            Да
          </SoftButton>
          <SoftLink
            to={buildPath(ROUTES.ME_SECTION, { section: 'training' })}
            size='lg'
          >
            Продлить
          </SoftLink>
        </div>
      </HeroCard>
    )
  }

  return (
    <HeroCard
      tone='calm'
      className='mx-3'
    >
      <IconBadge icon={PauseIcon} />
      <div className='flex flex-col gap-1.5'>
        <Title
          as='h2'
          size='2xl'
        >
          На паузе
        </Title>
        <Text className='text-sb-ink/55'>
          {pause.endDate ? `до ${formatDate(pause.endDate, 'd MMMM')}` : 'до отмены'}
        </Text>
        <Text
          size='sm'
          className='text-sb-ink/55'
        >
          Бот молчит, серия сохранена
        </Text>
      </div>
      <SoftButton
        variant='primary'
        size='lg'
        disabled={end.isPending}
        onClick={() => end.mutate()}
      >
        Снять паузу
      </SoftButton>
    </HeroCard>
  )
}
