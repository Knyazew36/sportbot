import { StethoscopeIcon, XIcon } from 'lucide-react'

import { useState } from 'react'

import { Tile } from '@/shared/ui/kit/Tile'
import { Text, Title } from '@/shared/ui/kit/Typography'

// Противопоказания из источников (docs/decisions/vacuum-method.md). Крестик прячет плашку только до следующего
// захода на экран: перед занятием она снова на виду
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
            Кому вакуум нельзя
          </Title>
          <Text
            size='sm'
            className='text-sb-ink/70 leading-normal'
          >
            Беременность, менструация и 4–5 дней после неё; болезни ЖКТ, органов брюшной полости и малого таза,
            недавние операции на них; высокое неконтролируемое давление и болезни сердца (в том числе АВ-блокада);
            тромбоз, глаукома; инфекции и острые воспаления; злокачественные образования, миома, внутриматочная
            спираль, грыжа.
          </Text>
          <Text
            size='sm'
            className='font-semibold'
          >
            При боли, головокружении или тошноте — прекрати.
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
