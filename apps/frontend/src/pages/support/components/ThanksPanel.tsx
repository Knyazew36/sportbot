import { StarIcon } from 'lucide-react'

import { ROUTES } from '@/shared/config/paths'
import { HeroCard } from '@/shared/ui/kit/HeroCard'
import { SoftLink } from '@/shared/ui/kit/SoftButton'
import { Text, Title } from '@/shared/ui/kit/Typography'

// Ответ команды на «спасибо» — только здесь, на экране: бот после оплаты ничего не пишет
export const ThanksPanel = ({ amount }: { amount: number }) => (
  <div className='px-gutter'>
    <HeroCard tone='done'>
      <div className='flex flex-col gap-2'>
        <Text
          size='sm'
          className='flex items-center gap-1.5 opacity-70'
        >
          Получили {amount}
          <StarIcon
            className='text-sb-gold size-4 fill-current'
            aria-hidden
          />
        </Text>
        <Title
          as='h3'
          size='2xl'
        >
          Это греет
        </Title>
        <Text>Спасибо, что ты с нами. Увидимся на тренировке.</Text>
      </div>
      <SoftLink
        to={ROUTES.ME}
        variant='paper'
        size='lg'
      >
        В профиль
      </SoftLink>
    </HeroCard>
  </div>
)
