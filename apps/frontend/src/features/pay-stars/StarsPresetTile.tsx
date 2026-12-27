import { StarIcon } from 'lucide-react'

import { ChoiceTile } from '@/shared/ui/kit/ChoiceTile'
import { Poster } from '@/shared/ui/kit/Typography'

type StarsPresetTileProps = {
  amount: number
  caption?: string
  selected: boolean
  onSelect: () => void
}

// Готовая сумма: крупное число, под ним повод; звезда в золоте над ним
export const StarsPresetTile = ({ amount, caption, selected, onSelect }: StarsPresetTileProps) => (
  <ChoiceTile
    lead={
      <StarIcon
        className='text-sb-gold size-5 shrink-0 fill-current'
        aria-hidden
      />
    }
    title={
      <Poster
        as='span'
        size='lg'
        numeric
      >
        {amount}
      </Poster>
    }
    description={caption}
    selected={selected}
    onSelect={onSelect}
  />
)
