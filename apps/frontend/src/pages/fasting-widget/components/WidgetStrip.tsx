import { cn } from '@/shared/lib/utils'
import { Poster, Text } from '@/shared/ui/kit/Typography'

import { WIDGET_TONE } from '../model/widget-tone'
import type { WidgetView } from '../model/widget-view'
import { WidgetRing } from './WidgetRing'

export const WidgetStrip = ({ view }: { view: WidgetView }) => {
  const tone = WIDGET_TONE[view.tone]

  return (
    <div
      className={cn(
        'sb-fast-scope flex h-[74px] w-full max-w-[338px] items-center gap-3 rounded-[24px] px-3.5 shadow-lg',
        tone.card,
      )}
    >
      <span className={tone.accent}>
        <WidgetRing
          view={view}
          size={46}
          stroke={5}
        />
      </span>
      <div className='flex min-w-0 flex-1 flex-col gap-1'>
        <Text
          size='2xs'
          className='truncate opacity-70'
        >
          {view.label}
        </Text>
        <Poster
          size='lg'
          numeric
        >
          {view.value}
        </Poster>
      </div>
      {view.action && (
        <Text
          as='span'
          size='xs'
          className={cn('flex h-9 shrink-0 items-center rounded-full px-4 font-semibold', tone.button)}
        >
          {view.action}
        </Text>
      )}
    </div>
  )
}
