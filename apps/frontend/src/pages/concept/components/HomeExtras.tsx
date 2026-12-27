import { ChevronRightIcon } from 'lucide-react'

import { initials } from '@/shared/ui/kit/PersonAvatar'
import { Text, Title } from '@/shared/ui/kit/Typography'

import { FORGOTTEN, FRIENDS, NEXT_UP } from '../model/concept-data'

// Строка «что дальше»: в день тренировки и после неё — куда уйдёт очередь завтра
export const NextUpRow = () => (
  <button
    type='button'
    className='bg-sb-sheet mx-3 flex items-center gap-3 rounded-[22px] p-4 text-left active:scale-[0.99]'
  >
    <div className='flex min-w-0 flex-1 flex-col gap-0.5'>
      <Text
        size='xs'
        className='text-sb-ink/55'
      >
        {NEXT_UP.day}
      </Text>
      <Title size='md'>{NEXT_UP.name}</Title>
      <Text
        size='xs'
        className='text-sb-ink/55'
      >
        {NEXT_UP.meta}
      </Text>
    </div>
    <ChevronRightIcon
      className='text-sb-ink/35 size-5 shrink-0'
      aria-hidden
    />
  </button>
)

// Две плитки контекста: забытые мышцы и друзья. Обе — подсказки, поэтому тише карточки дня
export const ContextTiles = () => (
  <section className='grid grid-cols-2 gap-2.5 px-3'>
    <button
      type='button'
      className='bg-sb-sheet flex min-h-[132px] flex-col justify-between gap-3 rounded-[22px] p-4 text-left active:scale-[0.98]'
    >
      <Text
        size='xs'
        className='text-sb-ink/55'
      >
        Давно не было
      </Text>
      <div className='flex flex-col gap-0.5'>
        <Title size='xl'>{FORGOTTEN.muscle}</Title>
        <Text
          size='xs'
          className='text-sb-ink/55'
        >
          {FORGOTTEN.days} дней без нагрузки
        </Text>
      </div>
    </button>
    <button
      type='button'
      className='bg-sb-sheet flex min-h-[132px] flex-col justify-between gap-3 rounded-[22px] p-4 text-left active:scale-[0.98]'
    >
      <div className='flex'>
        {FRIENDS.names.map((name, i) => (
          <span
            key={name}
            className='border-sb-sheet bg-sb-ink/8 -ml-2 flex size-9 items-center justify-center rounded-full border-2 text-[11px] font-semibold first:ml-0'
            style={{ zIndex: FRIENDS.names.length - i }}
          >
            {initials(name)}
          </span>
        ))}
      </div>
      <Text
        size='sm'
        className='font-medium'
      >
        {FRIENDS.text}
      </Text>
    </button>
  </section>
)

// «Планы поменялись» — два тихих действия в самом низу: они нужны редко и не спорят с «Начать»
export const PlanChange = () => (
  <section className='flex flex-col gap-3 px-5'>
    <Title
      as='h2'
      size='lg'
    >
      Планы поменялись?
    </Title>
    <div className='-mx-2 grid grid-cols-2 gap-2.5'>
      {['Другая тренировка', 'Сегодня не буду'].map(label => (
        <button
          key={label}
          type='button'
          className='border-sb-ink/15 h-12 rounded-full border-[1.5px] text-[14px] font-medium active:scale-[0.98]'
        >
          {label}
        </button>
      ))}
    </div>
  </section>
)
