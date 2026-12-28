import { cn } from '@/shared/lib/utils'
import { Poster, Text } from '@/shared/ui/kit/Typography'

import { WIDGET_TONE } from '../model/widget-tone'
import type { WidgetView } from '../model/widget-view'
import { WidgetRing } from './WidgetRing'

export const WidgetMedium = ({ view }: { view: WidgetView }) => {
  const tone = WIDGET_TONE[view.tone]

  return (
    <div
      className={cn(
        'sb-fast-scope flex h-[158px] w-full max-w-[338px] items-center gap-3 rounded-[24px] p-4 shadow-lg',
        tone.card,
      )}
    >
      <div className='flex h-full min-w-0 flex-1 flex-col justify-between'>
        <div className='flex flex-col gap-1'>
          <Text
            size='xs'
            className='opacity-70'
          >
            {view.label}
          </Text>
          <Poster
            size='2xl'
            numeric
          >
            {view.value}
          </Poster>
          <Text
            size='xs'
            className='font-medium'
          >
            {view.note}
          </Text>
        </div>
        {view.action ? (
          <Text
            as='span'
            size='sm'
            className={cn('flex h-9 w-fit items-center rounded-full px-5 font-semibold', tone.button)}
          >
            {view.action}
          </Text>
        ) : (
          <Text
            size='2xs'
            className='opacity-70'
          >
            {view.detail}
          </Text>
        )}
      </div>
      <span className={tone.accent}>
        <WidgetRing
          view={view}
          size={112}
          stroke={11}
        />
      </span>
    </div>
  )
}
