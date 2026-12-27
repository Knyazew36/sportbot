import { DumbbellIcon, LayersIcon, ShuffleIcon, TimerIcon } from 'lucide-react'

import { cn } from '@/shared/lib/utils'
import { RestArt } from '@/shared/ui/kit/Art'
import { Digits, Poster, Text, Title, Unit } from '@/shared/ui/kit/Typography'

import {
  COMPLEX,
  type DayState,
  EXERCISES,
  NEXT_UP,
  PROGRESS_DONE,
  PROGRESS_SET,
  RECORD,
  RESULT,
} from '../model/concept-data'
import { StartButton } from './StartButton'

const FACTS = [
  { icon: DumbbellIcon, text: `${COMPLEX.exercises} упражнений` },
  { icon: LayersIcon, text: `${COMPLEX.sets} подхода` },
  { icon: TimerIcon, text: `около ${COMPLEX.minutes} мин` },
]

// Цвет карточки — это состояние дня: синий «по плану», мятный «идёт» (state.work), чернила «закрыто», бумага «отдых»
const SHELL: Record<DayState, string> = {
  training: 'bg-sb-blue text-sb-paper',
  progress: 'bg-mint text-black',
  done: 'bg-sb-ink text-sb-paper',
  rest: 'bg-sb-sheet text-sb-ink',
}

type DayHeroProps = { state: DayState; clock: string }

// Карточка дня: один ответ на «что мне сейчас делать» и одна кнопка под большим пальцем
export const DayHero = ({ state, clock }: DayHeroProps) => (
  <section
    // Ключ перезапускает появление при смене состояния
    key={state}
    className={cn(
      'animate-in fade-in slide-in-from-bottom-3 mx-3 flex flex-col gap-5 rounded-[32px] p-5 duration-300',
      SHELL[state],
    )}
  >
    {state === 'training' && (
      <>
        <div className='flex items-center justify-between gap-3'>
          <Text
            as='span'
            size='xs'
            className='bg-sb-paper/15 rounded-full px-3 py-1.5 font-medium'
          >
            {COMPLEX.queue}
          </Text>
          <button
            type='button'
            className='bg-sb-paper/15 flex size-10 items-center justify-center rounded-full active:scale-95'
            aria-label='Другая тренировка'
          >
            <ShuffleIcon
              className='size-4.5'
              aria-hidden
            />
          </button>
        </div>
        <div className='flex flex-col gap-2.5'>
          <Poster
            as='h2'
            size='3xl'
            className='text-balance'
          >
            {COMPLEX.name}
          </Poster>
          <Text className='opacity-75'>{COMPLEX.muscles}</Text>
        </div>
        <ul className='flex flex-wrap gap-x-4 gap-y-2'>
          {FACTS.map(f => (
            <li
              key={f.text}
              className='flex items-center gap-1.5'
            >
              <f.icon
                className='size-4 opacity-70'
                aria-hidden
              />
              <Text
                as='span'
                size='sm'
                className='font-medium'
              >
                {f.text}
              </Text>
            </li>
          ))}
        </ul>
        <StartButton>Начать тренировку</StartButton>
      </>
    )}

    {state === 'progress' && (
      <>
        <div className='flex items-end justify-between gap-3'>
          <div className='flex flex-col gap-1.5'>
            <Text
              size='sm'
              className='opacity-65'
            >
              {COMPLEX.name}
            </Text>
            <Poster
              as='p'
              size='5xl'
              numeric
              aria-label={`Идёт ${clock}`}
            >
              <Digits>{clock}</Digits>
            </Poster>
          </div>
          <Text
            as='span'
            size='xs'
            className='rounded-full bg-black/10 px-3 py-1.5 font-medium'
          >
            {PROGRESS_DONE + 1} из {EXERCISES.length}
          </Text>
        </div>
        <div className='flex flex-col gap-2.5'>
          {/* Полоса по упражнениям: закрытые, текущее, оставшиеся */}
          <ol
            className='flex gap-1.5'
            aria-hidden
          >
            {EXERCISES.map((e, i) => (
              <li
                key={e.name}
                className={cn(
                  'h-2 flex-1 rounded-full',
                  i < PROGRESS_DONE ? 'bg-black' : i === PROGRESS_DONE ? 'bg-black/45' : 'bg-black/12',
                )}
              />
            ))}
          </ol>
          <Title size='md'>
            {EXERCISES[PROGRESS_DONE]?.name}, {PROGRESS_SET}
          </Title>
        </div>
        <StartButton tone='ink'>Продолжить</StartButton>
      </>
    )}

    {state === 'done' && (
      <>
        <div className='flex flex-col gap-2.5'>
          <Poster
            as='h2'
            size='3xl'
          >
            {COMPLEX.name}
          </Poster>
          <Text className='opacity-70'>Тренировка засчитана, серия продолжается.</Text>
        </div>
        <dl className='grid grid-cols-3 gap-2'>
          {RESULT.map(r => (
            <div
              key={r.label}
              className='bg-sb-paper/10 flex flex-col-reverse gap-2 rounded-[18px] px-3 py-3'
            >
              <Text
                as='dt'
                size='2xs'
                className='opacity-60'
              >
                {r.label}
              </Text>
              <Poster
                as='dd'
                size='md'
                numeric
                className='whitespace-nowrap'
              >
                {r.value}
                {r.unit && <Unit>{r.unit}</Unit>}
              </Poster>
            </div>
          ))}
        </dl>
        <div className='flex items-center gap-2.5'>
          {/* Жёлтый — редкий сигнал бренда, здесь по назначению: рекорд */}
          <span className='bg-voltage size-2.5 shrink-0 rounded-full' />
          <Text
            size='sm'
            className='font-medium'
          >
            {RECORD}
          </Text>
        </div>
        <button
          type='button'
          className='bg-sb-paper text-sb-ink h-14 rounded-[20px] text-[16px] font-bold tracking-[-0.02em] active:scale-[0.98]'
        >
          Посмотреть итог
        </button>
      </>
    )}

    {state === 'rest' && (
      <>
        <RestArt className='-my-2' />
        <div className='flex flex-col gap-1.5'>
          <Text
            size='sm'
            className='text-sb-ink/55'
          >
            {NEXT_UP.day} по плану
          </Text>
          <Title
            as='h2'
            size='xl'
          >
            {NEXT_UP.name}
          </Title>
          <Text
            size='sm'
            className='text-sb-ink/55'
          >
            {NEXT_UP.meta}
          </Text>
        </div>
        <button
          type='button'
          className='border-sb-ink/15 h-14 rounded-[20px] border-[1.5px] text-[16px] font-bold tracking-[-0.02em] active:scale-[0.98]'
        >
          Потренироваться сегодня
        </button>
      </>
    )}
  </section>
)
