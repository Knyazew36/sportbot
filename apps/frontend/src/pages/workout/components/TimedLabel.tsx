import { formatSeconds } from '@/shared/lib/hooks/use-deadline-timer'

// Подпись клавиши с идущим остатком: «Отдых 01:20», «Разминка 09:50» — одинаковая у обеих.
// Без ячеек Digits: в кнопке они разводили цифры слишком широко. Ширина рамки постоянная — подпись не прыгает
export const TimedLabel = ({ label, seconds }: { label: string; seconds: number }) => (
  <span className='flex items-center gap-2'>
    {label}
    <span className='font-display inline-block min-w-[2.6em] text-[1.3em] leading-none whitespace-nowrap tabular-nums'>
      {formatSeconds(seconds)}
    </span>
  </span>
)
