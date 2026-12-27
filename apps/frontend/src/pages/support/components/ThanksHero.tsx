import { StarIcon } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'

import { ScreenTitle } from '@/shared/ui/kit/ScreenTitle'

// Золотая «медаль». Звезда один раз покачивается при появлении, как медаль на ленте;
// при «уменьшить движение» стоит ровно
const Medal = () => {
  const still = useReducedMotion()
  return (
    <span className='bg-sb-gold-tint text-sb-gold mx-inset grid size-20 place-items-center rounded-full'>
      <motion.span
        initial={still ? false : { rotate: -18, scale: 0.6 }}
        animate={{ rotate: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 9, delay: 0.15 }}
      >
        <StarIcon
          className='size-9 fill-current'
          strokeWidth={2}
        />
      </motion.span>
    </span>
  )
}

export const ThanksHero = () => (
  <div className='flex flex-col gap-4'>
    <Medal />
    <ScreenTitle
      as='h2'
      lead='От тех, кто тренируется'
      title='Спасибо — звездой'
      description='Если бот помог не пропустить тренировку или дотянуть серию — можно передать команде спасибо. Приложение и так остаётся бесплатным, без подписок и рекламы.'
    />
  </div>
)
