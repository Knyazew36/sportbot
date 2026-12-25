import { cn } from '@/shared/lib/utils'
import { BodyMap, type HeatLevel } from '@/shared/ui/kit/BodyMap'
import { Text } from '@/shared/ui/kit/Typography'

import { loadDescription, type MuscleZone, ZONE_HEAT, ZONE_LABEL, zoneOf } from './muscle-zones'

type Item = { code: string; name: string; sets: number; forgotten?: boolean }

const LEGEND: { zone: MuscleZone; className: string }[] = [
  { zone: 'forgotten', className: 'bg-primary/15' },
  { zone: 'low', className: 'bg-primary/35' },
  { zone: 'ok', className: 'bg-primary/65' },
  { zone: 'high', className: 'bg-primary' },
]

type MuscleBodyMapProps = {
  items: Item[]
  /** Тап по мышце — туда же, куда ведёт её строка в списке */
  onPick?: (code: string) => void
}

// Карта тела над полосами: показывает, ГДЕ не хватает нагрузки, — названий мышц можно не знать.
// Точные числа — в полосах ниже: площадью тела количество не измерить, заливка здесь только указатель
export const MuscleBodyMap = ({ items, onPick }: MuscleBodyMapProps) => {
  const heat: Record<string, HeatLevel> = {}
  for (const item of items) {
    const level = ZONE_HEAT[zoneOf(item)]
    if (level) heat[item.code] = level
  }

  return (
    <figure className='flex flex-col gap-3'>
      <div className='mx-auto grid w-full max-w-[320px] grid-cols-2 gap-4'>
        {(['front', 'back'] as const).map(side => (
          <BodyMap
            key={side}
            side={side}
            heat={heat}
            onToggle={onPick}
            label={`Нагрузка по мышцам, вид ${side === 'front' ? 'спереди' : 'сзади'}${loadDescription(items)}`}
          />
        ))}
      </div>
      <ul className='flex flex-wrap justify-center gap-x-4 gap-y-2'>
        {LEGEND.map(({ zone, className }) => (
          <Text
            as='li'
            key={zone}
            size='2xs'
            tone='soft'
            className='flex items-center gap-1.5'
          >
            <span className={cn('border-foreground/40 size-3 border', className)} />
            {ZONE_LABEL[zone]}
          </Text>
        ))}
      </ul>
    </figure>
  )
}
