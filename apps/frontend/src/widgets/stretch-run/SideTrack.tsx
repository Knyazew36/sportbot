import { CheckIcon } from 'lucide-react'

import { cn } from '@/shared/lib/utils'
import { Text, Title } from '@/shared/ui/kit/Typography'

const SIDES = ['Правая', 'Левая'] as const

// Какую сторону тянем сейчас. Крупно над названием, а не значком на картинке:
// на низком экране картинка скрыта, и сторона пропадала вместе с ней
export const SideTrack = ({ side }: { side: 1 | 2 }) => (
  <div>
    <Text
      size='xs'
      tone='muted'
      className='mb-2 px-1'
    >
      Сторона {side} из 2
    </Text>
    <div className='grid grid-cols-2 gap-2'>
      {SIDES.map((label, i) => {
        const n = i + 1
        return (
          <div
            key={label}
            className={cn(
              'flex h-12 items-center justify-center gap-1.5 rounded-full',
              n === side ? 'bg-sb-blue text-sb-paper' : 'bg-sb-ink/6',
              n < side && 'text-sb-ink/55',
              n > side && 'text-sb-ink/40',
            )}
          >
            {n < side && (
              <CheckIcon
                className='size-4'
                strokeWidth={2.5}
              />
            )}
            <Title
              as='span'
              size='sm'
            >
              {label}
            </Title>
          </div>
        )
      })}
    </div>
  </div>
)
