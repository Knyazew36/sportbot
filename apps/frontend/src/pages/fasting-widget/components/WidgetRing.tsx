import { Ring } from '@/shared/ui/kit/Ring'

import type { WidgetView } from '../model/widget-view'

const TRACK = 'color-mix(in oklab, currentColor 45%, transparent)'

// Ход периода кольцом с иконкой фазы: читается с рабочего стола без единого слова
export const WidgetRing = ({ view, size, stroke }: { view: WidgetView; size: number; stroke: number }) => (
  <span className='relative flex shrink-0 items-center justify-center'>
    <Ring
      value={view.ring}
      size={size}
      stroke={stroke}
      inset={0}
      ticks={false}
      track={TRACK}
      bar='currentColor'
    />
    <view.icon
      className='absolute'
      style={{ width: size * 0.36, height: size * 0.36 }}
      strokeWidth={2.2}
      aria-hidden
    />
  </span>
)
