import type { StatsExportPeriod } from '@sportbot/api/entities/stats'

export const EXPORT_PERIODS: { value: StatsExportPeriod; label: string }[] = [
  { value: '1m', label: 'Месяц' },
  { value: '3m', label: '3 месяца' },
]
