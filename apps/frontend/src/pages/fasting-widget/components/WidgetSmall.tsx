import { cn } from '@/shared/lib/utils'
import { Poster, Text } from '@/shared/ui/kit/Typography'

import { WIDGET_TONE } from '../model/widget-tone'
import type { WidgetView } from '../model/widget-view'
import { WidgetRing } from './WidgetRing'

export const WidgetSmall = ({ view }: { view: WidgetView }) => (
  <div
    className={cn(
      'sb-fast-scope flex size-[158px] flex-col justify-between rounded-[24px] p-3.5 shadow-lg',
      WIDGET_TONE[view.tone].card,
    )}
  >
    <span className={cn('flex', WIDGET_TONE[view.tone].accent)}>
      <WidgetRing
        view={view}
        size={42}
        stroke={5}
      />
    </span>
    <div className='flex flex-col gap-1'>
      <Text
        size='2xs'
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
        size='2xs'
        className='font-medium'
      >
        {view.note}
      </Text>
    </div>
  </div>
)
