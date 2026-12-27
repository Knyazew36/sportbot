import { Chip } from '@/shared/ui/kit/Chip'

import { PERIODS, usePeriod } from './periods'

// Один переключатель периода на экран: прогресс, посещаемость и вес тела меняются вместе.
// Чипами, а не вкладками — иначе под вкладками разделов стояли бы вторые такие же
export const PeriodBar = () => {
  const [period, setPeriod] = usePeriod()

  return (
    <div
      role='group'
      aria-label='Период'
      className='px-gutter flex gap-2'
    >
      {PERIODS.map(p => (
        <Chip
          key={p.value}
          selected={p.value === period}
          onClick={() => setPeriod(p.value)}
          className='flex-1'
        >
          {p.label}
        </Chip>
      ))}
    </div>
  )
}
