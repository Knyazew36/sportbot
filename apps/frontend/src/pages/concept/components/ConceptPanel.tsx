import { MoonIcon, SunIcon } from 'lucide-react'

import { cn } from '@/shared/lib/utils'
import { Poster, Text, Title } from '@/shared/ui/kit/Typography'

import { DAY_STATES, type DayState } from '../model/concept-data'

const CHANGES = [
  {
    title: 'Один ответ на экран',
    text: 'Карточка дня говорит, что делать сейчас, и держит одну кнопку. Её цвет и есть состояние дня.',
  },
  {
    title: 'Кнопка — это знак',
    text: 'Мятная плитка с треугольником «старт» из логотипа стала главной клавишей. Жёсткая тень осталась только у неё.',
  },
  {
    title: 'Жесты вместо списков',
    text: 'Состав тренировки листается лентой, меню парит островом, редкие действия уехали вниз.',
  },
  {
    title: 'Бренд на месте',
    text: 'Бумага, чернила, один синий, Oswald и Golos Text. Поменялась форма: мягкие углы вместо квадратного плаката.',
  },
]

type ControlsProps = {
  state: DayState
  onState: (state: DayState) => void
  dark: boolean
  onToggleDark: () => void
  className?: string
}

// Переключатели концепта: состояние дня и тема. Живут вне телефона — это инструмент просмотра, а не часть главной
export const ConceptControls = ({ state, onState, dark, onToggleDark, className }: ControlsProps) => (
  <div className={cn('flex items-center gap-2', className)}>
    <div
      className='no-scrollbar bg-foreground/6 flex min-w-0 flex-1 gap-1 overflow-x-auto rounded-full p-1'
      role='tablist'
      aria-label='Состояние дня'
    >
      {DAY_STATES.map(s => (
        <button
          key={s.value}
          type='button'
          role='tab'
          aria-selected={state === s.value}
          onClick={() => onState(s.value)}
          className={cn(
            'h-9 flex-1 rounded-full px-3 text-[13px] font-medium whitespace-nowrap',
            state === s.value ? 'bg-foreground text-background' : 'text-foreground/65',
          )}
        >
          {s.label}
        </button>
      ))}
    </div>
    <button
      type='button'
      onClick={onToggleDark}
      aria-label={dark ? 'Светлая тема' : 'Тёмная тема'}
      className='bg-foreground/6 flex size-11 shrink-0 items-center justify-center rounded-full'
    >
      {dark ? <SunIcon className='size-5' /> : <MoonIcon className='size-5' />}
    </button>
  </div>
)

// Пояснения к концепту — только на широком экране, рядом с телефоном
export const ConceptNotes = () => (
  <div className='flex flex-col gap-8'>
    <div className='flex flex-col gap-3'>
      <Poster
        as='h1'
        size='3xl'
      >
        Главная, новая форма
      </Poster>
      <Text
        size='lg'
        tone='soft'
        className='max-w-[44ch]'
      >
        Концепт редизайна: главная ведёт себя как приложение, а не как страница. Переключи состояние дня и посмотри,
        как меняется карточка.
      </Text>
    </div>
    <ul className='flex flex-col gap-5'>
      {CHANGES.map(c => (
        <li
          key={c.title}
          className='flex max-w-[46ch] flex-col gap-1'
        >
          <Title size='md'>{c.title}</Title>
          <Text
            size='sm'
            tone='muted'
          >
            {c.text}
          </Text>
        </li>
      ))}
    </ul>
  </div>
)
