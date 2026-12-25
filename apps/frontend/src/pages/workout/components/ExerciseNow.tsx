import { ChevronRightIcon } from 'lucide-react'

import type { WorkoutItem } from '@sportbot/api/entities/workout'
import { Rise } from '@/shared/ui/kit/Reveal'
import { Eyebrow, Poster, Text } from '@/shared/ui/kit/Typography'

import type { ExerciseView } from '../model/use-exercise-view'

import { BlockTitle } from './BlockTitle'
import { setCaption } from './set-caption'
import { MAX_PIPS } from './set-pips'
import { SetPips } from './SetPips'

type ExerciseNowProps = {
  item: WorkoutItem
  view: ExerciseView
  /** Упражнение только смотрят: подхода «на очереди» у него нет */
  viewing?: boolean
  /** Карточка суперсета уже: число мельче */
  compact?: boolean
  onHistory: () => void
  /** Тап по расчётной цели — «Почему такая цель» */
  onWhy: () => void
}

// Главный блок экрана — что делать в следующем подходе. Единственный синий акцент и единственный счёт подходов:
// между подходами на экран смотрят секунду, и ответ должен быть один
export const ExerciseNow = ({ item, view, viewing, compact, onHistory, onWhy }: ExerciseNowProps) => {
  const { done, number, planDone } = view
  const planned = item.plannedSets
  // План выполнен или упражнение чужое — показываем сделанное, а не «следующий подход»
  const summary = planDone || viewing
  const caption = planDone
    ? `план выполнен · ${done} из ${planned}`
    : viewing
      ? `сделано ${done} из ${planned}`
      : setCaption(number, planned)

  return (
    <Rise>
      <section>
        <div className='flex flex-col gap-2.5 pb-3'>
          <BlockTitle
            title={caption}
            right={
              planned > 0 &&
              planned <= MAX_PIPS && (
                <SetPips
                  done={done}
                  planned={planned}
                  // Контур «на очереди» — только у упражнения, которое делают
                  number={summary ? 0 : number}
                />
              )
            }
          />
          {summary && view.today ? (
            <Poster
              as='p'
              size={compact ? 'md' : 'lg'}
            >
              {view.today}
            </Poster>
          ) : view.target ? (
            // Расчётная цель — кнопка: по ней видно, из чего она посчитана. Подчёркнутая причина — намёк на нажатие
            <button
              type='button'
              onClick={onWhy}
              aria-label={`Цель ${view.now.text}: почему такая`}
              className='focus-visible:ring-ring/25 flex w-full flex-col gap-2.5 text-left outline-none focus-visible:ring-4'
            >
              <Poster
                as='span'
                size={compact ? 'xl' : '3xl'}
                tone='primary'
                fit
                className='block w-full'
              >
                {view.now.text}
              </Poster>
              <Text
                as='span'
                size='xs'
                tone='muted'
                className='decoration-foreground/30 underline decoration-dotted underline-offset-4'
              >
                {view.now.note}
              </Text>
            </button>
          ) : (
            <>
              <Poster
                as='p'
                size={compact ? 'xl' : '3xl'}
                tone='primary'
                fit
              >
                {view.now.text}
              </Poster>
              <Text
                size='xs'
                tone='muted'
              >
                {view.now.note}
              </Text>
            </>
          )}
        </div>
        {/* Упражнение раньше не делали — сравнивать не с чем, строки нет.
            Строка — кнопка: по ней вся история упражнения, не уходя с тренировки */}
        {view.last && (
          <button
            type='button'
            onClick={onHistory}
            className='border-border flex w-full items-center justify-between gap-2 border-y-[1.5px] py-2.5 text-left'
          >
            <span className='flex min-w-0 flex-col gap-0.5'>
              <Eyebrow>прошлый раз · {view.last.date}</Eyebrow>
              <Text
                as='span'
                size='sm'
                className='tabular-nums'
              >
                {view.last.text}
              </Text>
            </span>
            <ChevronRightIcon
              className='text-foreground/40 size-5 shrink-0'
              aria-hidden
            />
          </button>
        )}
      </section>
    </Rise>
  )
}
