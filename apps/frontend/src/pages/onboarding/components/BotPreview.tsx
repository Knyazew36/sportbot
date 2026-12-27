import { motion } from 'motion/react'

import { cn } from '@/shared/lib/utils'
import { Poster, Text } from '@/shared/ui/kit/Typography'

import { ITEM_VARIANTS } from '../model/motion'

type BotPreviewProps = {
  morningTime: string
  eveningTime: string
  /** Выбрано «не надо»: сообщения гаснут */
  muted: boolean
}

// Вместо пояснения — сами сообщения бота, которые придут в тренировочный день
export const BotPreview = ({ morningTime, eveningTime, muted }: BotPreviewProps) => (
  <div
    aria-hidden
    className={cn('flex flex-col gap-2 transition-opacity duration-300', muted && 'opacity-45')}
  >
    {[
      { time: morningTime, text: 'Сегодня по плану тренировка', side: 'self-start rounded-bl-md' },
      { time: eveningTime, text: 'Как прошло?', side: 'self-end rounded-br-md' },
    ].map(m => (
      <motion.div
        key={m.text}
        variants={ITEM_VARIANTS}
        className={cn('bg-sb-sheet rounded-tile flex max-w-[85%] items-baseline gap-3 px-4 py-3', m.side)}
      >
        <Poster
          as='span'
          size='sm'
          numeric
          className='text-sb-blue'
        >
          {m.time}
        </Poster>
        <Text as='span'>{m.text}</Text>
      </motion.div>
    ))}
    <Text
      size='xs'
      className='text-sb-ink/55 text-center'
    >
      {muted ? 'Бот не будет писать' : 'Так будет выглядеть'}
    </Text>
  </div>
)
