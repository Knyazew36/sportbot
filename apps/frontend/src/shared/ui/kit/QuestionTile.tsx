import type { ReactNode } from 'react'

import { cn } from '@/shared/lib/utils'

import { Tile } from './Tile'
import { Text, Title } from './Typography'

type QuestionTileProps = {
  title: string
  description?: ReactNode
  /** Две кнопки ответа (SoftButton) */
  children: ReactNode
  className?: string
}

// Вопрос, на который ждут ответа: подсвеченная плитка с двумя ответами рядом
export const QuestionTile = ({ title, description, children, className }: QuestionTileProps) => (
  <Tile
    tone='accent'
    className={cn('flex flex-col gap-3', className)}
  >
    <div className='flex flex-col gap-1'>
      <Title
        as='h2'
        size='lg'
      >
        {title}
      </Title>
      {description && (
        <Text
          size='sm'
          className='text-sb-ink/55'
        >
          {description}
        </Text>
      )}
    </div>
    <div className='grid grid-cols-2 gap-2.5'>{children}</div>
  </Tile>
)
