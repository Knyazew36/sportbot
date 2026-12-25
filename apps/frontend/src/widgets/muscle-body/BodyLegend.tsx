import { cn } from '@/shared/lib/utils'
import { Text } from '@/shared/ui/kit/Typography'

import { LEVEL_DOTS } from './legend'

/** Легенда ступеней объёмной карты: labels — по порядку от пустой мышцы к самой нагруженной */
export const BodyLegend = ({ labels }: { labels: readonly string[] }) => (
  <ul className='flex flex-wrap justify-center gap-x-4 gap-y-2'>
    {labels.map((label, level) => (
      <Text
        as='li'
        key={label}
        size='2xs'
        tone='soft'
        className='flex items-center gap-1.5'
      >
        <span className={cn('border-foreground/40 size-3 rounded-full border', LEVEL_DOTS[level])} />
        {label}
      </Text>
    ))}
  </ul>
)
