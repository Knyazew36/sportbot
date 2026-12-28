import { UtensilsIcon } from 'lucide-react'

import type { ReactNode } from 'react'

import {
  eatingStart,
  FASTING_PROTOCOLS,
  findProtocol,
  formatFastDuration,
} from '@sportbot/api/entities/fasting'
import { Chip } from '@/shared/ui/kit/Chip'
import { Tile } from '@/shared/ui/kit/Tile'
import { Poster, Text } from '@/shared/ui/kit/Typography'

import type { FastWindow } from '../model/dial'
import { WindowDial } from './WindowDial'

type PeriodProps = {
  /** Знак периода: тот же, что на круге */
  sign: ReactNode
  label: string
  from: string
  to: string
}

// Период словами и временем: что на круге цветное, а что серое
const Period = ({ sign, label, from, to }: PeriodProps) => (
  <div className='flex min-w-0 flex-col gap-1.5'>
    <Text
      as='span'
      size='xs'
      className='text-sb-ink/55 flex items-center gap-1.5'
    >
      {sign}
      {label}
    </Text>
    <Poster
      as='span'
      size='lg'
      numeric
      fit
    >
      {from}–{to}
    </Poster>
  </div>
)

type WindowFieldProps = {
  value: FastWindow
  onChange: (value: FastWindow) => void
}

// Режим и окно одним полем: готовый режим ставит длину, круг — и длину, и время
export const WindowField = ({ value, onChange }: WindowFieldProps) => {
  const protocol = findProtocol(value.minutes)
  const eatFrom = eatingStart(value.start, value.minutes)

  return (
    <div className='flex flex-col gap-2.5'>
      <div
        role='group'
        aria-label='Готовые режимы'
        className='grid grid-cols-5 gap-1.5'
      >
        {FASTING_PROTOCOLS.map(p => (
          <Chip
            key={p.hours}
            selected={p.hours * 60 === value.minutes}
            onClick={() => onChange({ ...value, minutes: p.hours * 60 })}
            className='w-full px-0'
          >
            {p.label}
          </Chip>
        ))}
      </div>
      <Text
        size='xs'
        className='text-sb-ink/55 px-2'
      >
        {protocol?.note ?? `Свой режим: ${formatFastDuration(value.minutes)} без еды`}
      </Text>

      <Tile className='flex flex-col gap-5'>
        <div className='grid grid-cols-2 gap-3'>
          <Period
            sign={<span className='bg-sb-blue size-2.5 shrink-0 rounded-full' />}
            label='Без еды'
            from={value.start}
            to={eatFrom}
          />
          <Period
            sign={
              <UtensilsIcon
                className='size-4 shrink-0'
                aria-hidden
              />
            }
            label='Окно еды'
            from={eatFrom}
            to={value.start}
          />
        </div>
        <WindowDial
          value={value}
          onChange={onChange}
        />
      </Tile>
    </div>
  )
}
