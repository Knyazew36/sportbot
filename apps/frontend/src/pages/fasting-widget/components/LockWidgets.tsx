import { Ring } from '@/shared/ui/kit/Ring'
import { Poster, Text } from '@/shared/ui/kit/Typography'

import type { WidgetView } from '../model/widget-view'

// Виджеты экрана блокировки iOS система рисует одним цветом: фиолетового здесь нет, различаем формой и текстом
const TRACK = 'color-mix(in oklab, currentColor 45%, transparent)'

export const LockCircular = ({ view }: { view: WidgetView }) => (
  <div className='relative flex size-[76px] shrink-0 items-center justify-center rounded-full bg-white/15 backdrop-blur-md'>
    <Ring
      value={view.ring}
      size={68}
      stroke={5}
      inset={0}
      ticks={false}
      track={TRACK}
      bar='currentColor'
      className='absolute'
    />
    <div className='relative flex flex-col items-center gap-0.5'>
      <view.icon
        className='size-3.5'
        strokeWidth={2.4}
        aria-hidden
      />
      <Poster
        as='span'
        size='xs'
        numeric
      >
        {view.lock}
      </Poster>
    </div>
  </div>
)

export const LockRectangular = ({ view }: { view: WidgetView }) => (
  <div className='flex h-[76px] w-[172px] flex-col justify-center gap-1 rounded-[14px] bg-white/15 px-3 backdrop-blur-md'>
    <div className='flex items-center gap-1.5'>
      <view.icon
        className='size-3.5 shrink-0'
        strokeWidth={2.4}
        aria-hidden
      />
      <Text
        as='span'
        size='2xs'
        className='truncate font-semibold'
      >
        {view.label}
      </Text>
    </div>
    <Poster
      size='md'
      numeric
    >
      {view.value}
    </Poster>
    <Text
      size='2xs'
      className='truncate opacity-75'
    >
      {view.note}
    </Text>
  </div>
)
