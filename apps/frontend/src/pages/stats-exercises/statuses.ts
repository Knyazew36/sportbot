/** «Все» — значение без фильтра */
export const CHIP_ALL = 'all'

export const STATUSES = [
  { value: CHIP_ALL, label: 'Все' },
  { value: 'growing', label: 'Растут' },
  { value: 'stalled', label: 'Стоят' },
] as const

export type Status = (typeof STATUSES)[number]['value']
