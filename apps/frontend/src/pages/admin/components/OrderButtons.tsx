import { ArrowDownIcon, ArrowUpIcon } from 'lucide-react'

import { SoftButton } from '@/shared/ui/kit/SoftButton'

type OrderButtonsProps = {
  /** Что двигаем: для скринридера */
  label: string
  index: number
  count: number
  pending: boolean
  onMove: (shift: -1 | 1) => void
}

// Стрелки порядка: выше и ниже
export const OrderButtons = ({ label, index, count, pending, onMove }: OrderButtonsProps) => (
  <>
    <SoftButton
      variant='tonal'
      size='icon'
      aria-label={`Выше: ${label}`}
      disabled={index === 0 || pending}
      onClick={() => onMove(-1)}
    >
      <ArrowUpIcon aria-hidden />
    </SoftButton>
    <SoftButton
      variant='tonal'
      size='icon'
      aria-label={`Ниже: ${label}`}
      disabled={index === count - 1 || pending}
      onClick={() => onMove(1)}
    >
      <ArrowDownIcon aria-hidden />
    </SoftButton>
  </>
)
