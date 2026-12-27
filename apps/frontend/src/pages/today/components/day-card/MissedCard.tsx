import { pluralize } from '@front-cmdt/utils/pluralize'

import { type DayToday, useFixDay } from '@sportbot/api/entities/day'
import { buildPath, ROUTES } from '@/shared/config/paths'
import { DAY_FORMS } from '@/shared/lib/plural-forms'
import { ConfirmAction } from '@/shared/ui/kit/ConfirmAction'
import { HeroCard } from '@/shared/ui/kit/HeroCard'
import { KeyLink } from '@/shared/ui/kit/KeyButton'
import { SoftButton, SoftLink } from '@/shared/ui/kit/SoftButton'
import { Tile } from '@/shared/ui/kit/Tile'
import { Text, Title } from '@/shared/ui/kit/Typography'

import { dayCta } from '../../model/day-summary'

const streakLine = ({ current, best }: DayToday['streak']) => {
  if (current > 0)
    return `Заморозка сохранила серию, сейчас ${pluralize(current, DAY_FORMS)}. Следующая заморозка через 2 недели.`
  if (best > 0) return `Серия прервалась, рекорд серии ${pluralize(best, DAY_FORMS)} остаётся.`
  return null
}

// Пропуск. Исправить (business-tz, 8.3): тренировка была без записи — отметить её;
// или потренироваться сейчас — записанная тренировка сама закроет пропуск
export const MissedCard = ({ day, suggestPause }: { day: DayToday; suggestPause: boolean }) => {
  const fix = useFixDay()
  const dayId = day.dayId
  const cta = dayCta(day)
  const line = streakLine(day.streak)

  return (
    <>
      <HeroCard
        tone='calm'
        className='mx-3'
      >
        <div className='flex flex-col gap-2.5'>
          <Title
            as='h2'
            size='2xl'
          >
            Пропуск
          </Title>
          {line && <Text className='text-sb-ink/55'>{line}</Text>}
        </div>
        {cta && <KeyLink to={cta.to}>Потренироваться</KeyLink>}
        {dayId && (
          <ConfirmAction
            title='Тренировка всё-таки была?'
            description='Отмечу день тренировкой дня по очереди, серия пересчитается.'
            confirmLabel='Отметить'
            confirmVariant='default'
            onConfirm={() => fix.mutateAsync({ dayId, status: 'DONE' })}
            trigger={<SoftButton size='lg' />}
          >
            Тренировка была
          </ConfirmAction>
        )}
      </HeroCard>

      {suggestPause && (
        <Tile
          tone='accent'
          className='mx-3 flex flex-col gap-3'
        >
          <div className='flex flex-col gap-1'>
            <Title
              as='h2'
              size='lg'
            >
              Три пропуска подряд
            </Title>
            <Text
              size='sm'
              className='text-sb-ink/55'
            >
              Можно поставить паузу — бот помолчит, пропуски на паузе не считаются, рекорд серии остаётся.
            </Text>
          </div>
          <SoftLink to={buildPath(ROUTES.ME_SECTION, { section: 'training' })}>Поставить паузу</SoftLink>
        </Tile>
      )}
    </>
  )
}
