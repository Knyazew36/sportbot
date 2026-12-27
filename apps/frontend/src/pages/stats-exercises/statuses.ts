import { CHIP_ALL } from '@/shared/ui/kit/ChipFilter'

export const STATUSES = [
  { value: CHIP_ALL, label: 'Все' },
  { value: 'growing', label: 'Растут' },
  { value: 'stalled', label: 'Стоят' },
] as const

export type Status = (typeof STATUSES)[number]['value']
