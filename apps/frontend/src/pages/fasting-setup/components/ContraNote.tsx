import { StethoscopeIcon, XIcon } from 'lucide-react'

import { useState } from 'react'

import { Tile } from '@/shared/ui/kit/Tile'
import { Text, Title } from '@/shared/ui/kit/Typography'

// Показываем до первого включения: кому режим не подходит. Список — из общих предостережений в обзорах
// (до 18 лет, беременность и кормление, расстройства пищевого поведения, диабет), без обещаний пользы.
// Крестик прячет плашку до следующего захода на экран: прочитанным предупреждение считается при включении
export const ContraNote = () => {
  const [closed, setClosed] = useState(false)
  if (closed) return null

  return (
    <div className='px-gutter'>
      <Tile
        tone='outline'
        className='relative flex gap-3'
      >
        <span className='bg-sb-ink/6 flex size-10 shrink-0 items-center justify-center rounded-full'>
          <StethoscopeIcon
            className='size-4.5'
            aria-hidden
          />
        </span>
        <div className='flex min-w-0 flex-col gap-1.5'>
          <Title
            as='h2'
            size='sm'
            className='pr-8'
          >
            Это не совет врача
          </Title>
          <Text
            size='sm'
            className='text-sb-ink/70'
          >
            Голодание не подходит до 18 лет, при беременности и кормлении грудью, при расстройствах пищевого
            поведения. При диабете и других хронических болезнях — сначала поговори с врачом.
          </Text>
        </div>
        <button
          type='button'
          aria-label='Скрыть предупреждение'
          className='text-sb-ink/55 hover:text-sb-ink absolute top-2 right-2 flex size-9 items-center justify-center rounded-full outline-none focus-visible:outline-2 focus-visible:outline-(--sb-focus,var(--sb-blue))'
          onClick={() => setClosed(true)}
        >
          <XIcon
            className='size-4.5'
            aria-hidden
          />
        </button>
      </Tile>
    </div>
  )
}
