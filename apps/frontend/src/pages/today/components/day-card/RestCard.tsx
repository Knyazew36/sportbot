import { pluralize } from '@front-cmdt/utils/pluralize'

import type { DayToday } from '@sportbot/api/entities/day'
import { formatUpcoming } from '@/shared/lib/format'
import { EXERCISE_FORMS } from '@/shared/lib/plural-forms'
import { RestArt } from '@/shared/ui/kit/Art'
import { HeroCard } from '@/shared/ui/kit/HeroCard'
import { SoftLink } from '@/shared/ui/kit/SoftButton'
import { Text, Title } from '@/shared/ui/kit/Typography'

import { dayCta } from '../../model/day-summary'

// День отдыха: когда следующая и что там; можно всё равно потренироваться (внеплановая, 7.2)
export const RestCard = ({ day }: { day: DayToday }) => {
  const cta = dayCta(day)
  const next = day.next

  return (
    <HeroCard
      tone='calm'
      className='mx-3'
    >
      <RestArt className='-my-2' />
      {next && (
        <div className='flex flex-col gap-1.5'>
          <Text
            size='sm'
            className='text-sb-ink/55'
          >
            {next.date ? `Следующая, ${formatUpcoming(next.date, day.date)}` : 'Следующая'}
          </Text>
          <Title
            as='h2'
            size='xl'
          >
            {next.complexName}
          </Title>
          <Text
            size='sm'
            className='text-sb-ink/55'
          >
            {pluralize(next.exerciseCount, EXERCISE_FORMS)}
          </Text>
        </div>
      )}
      {cta && (
        <SoftLink
          to={cta.to}
          size='lg'
        >
          Потренироваться сегодня
        </SoftLink>
      )}
    </HeroCard>
  )
}
