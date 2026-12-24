import { CheckIcon } from 'lucide-react'

import { cn } from '@/shared/lib/utils'
import { Poster, Text } from '@/shared/ui/kit/Typography'
import { Button } from '@/shared/ui/shadcn/animate-ui/components/buttons/button'

type ChoiceTileProps = {
  title: string
  caption?: string
  selected: boolean
  onClick: () => void
  className?: string
}

// Крупный ответ на вопрос шага: плитка с тенью, выбранная залита
export const ChoiceTile = ({ title, caption, selected, onClick, className }: ChoiceTileProps) => (
  <Button
    type='button'
    role='radio'
    aria-checked={selected}
    variant={selected ? 'default' : 'outline'}
    size='lg'
    onClick={onClick}
    className={cn('relative h-32 flex-col items-start justify-end gap-1 p-4 text-left whitespace-normal', className)}
  >
    <CheckIcon
      className={cn('absolute top-3 right-3 size-6 transition-transform duration-200', !selected && 'scale-0')}
      strokeWidth={3}
    />
    <Poster
      as='span'
      size='lg'
    >
      {title}
    </Poster>
    {caption && (
      <Text
        as='span'
        size='xs'
        className='opacity-70'
      >
        {caption}
      </Text>
    )}
  </Button>
)
