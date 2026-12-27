import { ArrowRightIcon } from 'lucide-react'

import { useCooldown } from '@sportbot/api/entities/workout'
import { buildPath, ROUTES } from '@/shared/config/paths'
import { HeroCard } from '@/shared/ui/kit/HeroCard'
import { KeyLink } from '@/shared/ui/kit/KeyButton'
import { Poster, Text } from '@/shared/ui/kit/Typography'
import { pluralize } from '@front-cmdt/utils/pluralize'

// Заминка — следующий шаг после финиша, поэтому предлагаем её главной плашкой, а не ссылкой в журнале.
// Набор с сервера тот же, что откроется в заминке; растяжек под эти мышцы нет — нечего и предлагать
export const CooldownOffer = ({ workoutId, className }: { workoutId: number; className?: string }) => {
  const cooldown = useCooldown(workoutId)
  const c = cooldown.data
  if (!c || c.main.length + c.optional.length === 0) return null

  return (
    <HeroCard
      tone='done'
      className={className}
    >
      <div className='flex flex-col gap-2'>
        <Text
          size='sm'
          className='opacity-60'
        >
          Следующий шаг
        </Text>
        <Poster
          size='xl'
          numeric
          className='normal-case'
        >
          Заминка ~{c.minutes} мин
        </Poster>
        <Text
          size='sm'
          className='opacity-70'
        >
          {pluralize(c.main.length, ['растяжка', 'растяжки', 'растяжек'])} на мышцы, которые работали. Таймер
          запускаешь сам.
        </Text>
      </div>
      <KeyLink flat
        to={buildPath(ROUTES.COOLDOWN, { workoutId })}
        tone='blue'
        icon={ArrowRightIcon}
      >
        Начать заминку
      </KeyLink>
    </HeroCard>
  )
}
