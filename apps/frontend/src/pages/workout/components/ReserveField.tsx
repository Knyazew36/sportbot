import { CircleHelpIcon } from 'lucide-react'

import { useState } from 'react'

import { type Reserve, RESERVE_LABEL, RESERVE_QUESTION, RESERVES } from '@sportbot/api/lib/reserve'
import { Segmented } from '@/shared/ui/kit/Segmented'
import { Eyebrow } from '@/shared/ui/kit/Typography'

import { ReserveHelpSheet } from './ReserveHelpSheet'

const OPTIONS = RESERVES.map(value => ({ value, label: RESERVE_LABEL[value] }))

type ReserveFieldProps = {
  value: Reserve | null
  onChange: (value: Reserve | null) => void
}

// Запас повторов в окне ввода подхода: один необязательный тап. Повторное нажатие снимает ответ.
// «?» объясняет, что это и зачем: без объяснения вопрос выглядит лишней анкетой
export const ReserveField = ({ value, onChange }: ReserveFieldProps) => {
  const [helpOpen, setHelpOpen] = useState(false)
  return (
    <div className='flex flex-col gap-1.5'>
      <div className='flex items-center justify-between gap-2'>
        <Eyebrow>{RESERVE_QUESTION}</Eyebrow>
        <button
          type='button'
          onClick={() => setHelpOpen(true)}
          aria-label='Что такое запас повторов и зачем он нужен'
          // Зона нажатия 44 px при иконке 20 px: отрицательный отступ держит строку низкой
          className='text-foreground/50 focus-visible:ring-ring/25 -m-3 flex size-11 items-center justify-center rounded-full outline-none focus-visible:ring-4'
        >
          <CircleHelpIcon
            className='size-5'
            aria-hidden
          />
        </button>
      </div>
      <Segmented<Reserve | ''>
        options={OPTIONS}
        value={value ?? ''}
        emptyValue=''
        onValueChange={next => onChange(next === '' ? null : next)}
        size='default'
        stretch
      />
      <ReserveHelpSheet
        open={helpOpen}
        onOpenChange={setHelpOpen}
      />
    </div>
  )
}
