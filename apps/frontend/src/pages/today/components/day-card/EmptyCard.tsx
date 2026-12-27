import { ROUTES } from '@/shared/config/paths'
import { HeroCard } from '@/shared/ui/kit/HeroCard'
import { SoftLink } from '@/shared/ui/kit/SoftButton'
import { Text, Title } from '@/shared/ui/kit/Typography'

// Нет активной программы или в ней нет комплексов: бот не может предложить тренировку
export const EmptyCard = () => (
  <HeroCard
    tone='calm'
    className='mx-3'
  >
    <div className='flex flex-col gap-2.5'>
      <Title
        as='h1'
        size='2xl'
      >
        Программы пока нет
      </Title>
      <Text className='text-sb-ink/55'>
        Возьми готовый шаблон или собери свою — и бот будет выдавать тренировки по очереди.
      </Text>
    </div>
    <div className='flex flex-col gap-2.5'>
      <SoftLink
        to={ROUTES.PROGRAMS}
        variant='primary'
        size='lg'
      >
        Взять шаблон
      </SoftLink>
      <SoftLink
        to={ROUTES.PROGRAMS}
        size='lg'
      >
        Собрать свою
      </SoftLink>
    </div>
  </HeroCard>
)
