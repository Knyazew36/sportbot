import { CircleHelpIcon } from 'lucide-react'

import { useState } from 'react'

import { type Reserve, RESERVE_LABEL, RESERVE_QUESTION, RESERVES } from '@sportbot/api/lib/reserve'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { Text } from '@/shared/ui/kit/Typography'

import { ReserveHelpSheet } from './ReserveHelpSheet'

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
        <Text
          as='span'
          size='sm'
          className='font-medium'
        >
          {RESERVE_QUESTION}
        </Text>
        <button
          type='button'
          onClick={() => setHelpOpen(true)}
          aria-label='Что такое запас повторов и зачем он нужен'
          // Зона нажатия 48 px при иконке 20 px: отрицательный отступ держит строку низкой
          className='text-foreground/50 focus-visible:ring-ring/25 -my-3.5 -mr-2 flex size-12 items-center justify-center rounded-full outline-none focus-visible:ring-4'
        >
          <CircleHelpIcon
            className='size-5'
            aria-hidden
          />
        </button>
      </div>
      <div
        role='group'
        aria-label={RESERVE_QUESTION}
        className='grid grid-cols-3 gap-2'
      >
        {RESERVES.map(option => (
          <SoftButton
            key={option}
            variant={value === option ? 'primary' : 'tonal'}
            className='px-2'
            aria-pressed={value === option}
            onClick={() => onChange(value === option ? null : option)}
          >
            {RESERVE_LABEL[option]}
          </SoftButton>
        ))}
      </div>
      <ReserveHelpSheet
        open={helpOpen}
        onOpenChange={setHelpOpen}
      />
    </div>
  )
}
