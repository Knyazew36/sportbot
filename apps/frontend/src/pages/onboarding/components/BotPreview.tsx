import { motion } from 'motion/react'

import { cn } from '@/shared/lib/utils'
import { Eyebrow, Poster, Text } from '@/shared/ui/kit/Typography'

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
    className={cn('flex flex-col gap-3 transition-opacity duration-300', muted && 'opacity-45')}
  >
    {[
      { time: morningTime, text: 'Сегодня по плану тренировка', side: 'self-start' },
      { time: eveningTime, text: 'Как прошло?', side: 'self-end' },
    ].map(m => (
      <motion.div
        key={m.text}
        variants={ITEM_VARIANTS}
        className={cn('border-foreground bg-background flex max-w-[85%] items-baseline gap-3 border-[1.5px] px-4 py-3', m.side)}
      >
        <Poster
          as='span'
          size='md'
          tone='primary'
        >
          {m.time}
        </Poster>
        <Text as='span'>{m.text}</Text>
      </motion.div>
    ))}
    <Eyebrow
      as='p'
      className='text-center'
    >
      {muted ? 'бот не будет писать' : 'так будет выглядеть'}
    </Eyebrow>
  </div>
)
