import type { ReactNode } from 'react'

import { cn } from '@/shared/lib/utils'
import { Text } from '@/shared/ui/kit/Typography'

import { WALLPAPER } from '../model/wallpaper'

const ICONS = Array.from({ length: 8 }, (_, i) => i)

type PhoneScreenProps = { dark?: boolean; time: string; children: ReactNode }

// Кусок рабочего стола: статус-бар, виджет и ряды иконок-заглушек — чтобы оценить размер и контраст на обоях
export const PhoneScreen = ({ dark, time, children }: PhoneScreenProps) => (
  <figure className='flex w-full max-w-[370px] flex-col gap-2'>
    <div
      className={cn('flex flex-col gap-5 rounded-[40px] px-4 pt-3 pb-5 text-white', dark && 'dark')}
      style={{ backgroundImage: dark ? WALLPAPER.dark : WALLPAPER.light }}
    >
      <Text
        size='sm'
        className='px-3 font-semibold'
      >
        {time}
      </Text>
      <div className='flex justify-center'>{children}</div>
      <div
        aria-hidden
        className='grid grid-cols-4 justify-items-center gap-y-4'
      >
        {ICONS.map(i => (
          <span
            key={i}
            className={cn('size-14 rounded-[16px]', dark ? 'bg-white/12' : 'bg-white/45')}
          />
        ))}
      </div>
    </div>
    <Text
      as='figcaption'
      size='2xs'
      className='text-sb-ink/55 text-center'
    >
      {dark ? 'Тёмная тема' : 'Светлая тема'}
    </Text>
  </figure>
)
