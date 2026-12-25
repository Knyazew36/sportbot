import { ArrowRightIcon, PlayIcon, PlusIcon } from 'lucide-react'

import { formatSeconds, type useDeadlineTimer } from '@/shared/lib/hooks/use-deadline-timer'
import { cn } from '@/shared/lib/utils'
import { Ring } from '@/shared/ui/kit/Ring'
import { Digits, Eyebrow, Poster } from '@/shared/ui/kit/Typography'
import { Button } from '@/shared/ui/shadcn/animate-ui/components/buttons/button'

import { FocusShell } from './FocusShell'
import { RestRays } from './RestRays'
import { TimeBumps, useTimeBumps } from './TimeBumps'
import { NEXT_LABEL, type NextMode } from './WorkoutActions'

type FocusRestProps = {
  timer: ReturnType<typeof useDeadlineTimer>
  title: string
  startedAt: string
  nextSet: number
  plannedSets: number
  /** Отдых между кругами суперсета: табло считает круги */
  round: { letter: string; number: number; rounds: number } | null
  /** Цель следующего подхода: «62,5 × 8»; null — подсказывать нечего */
  nextText: string | null
  /** Отдых закончен или пропущен — сразу следующий подход */
  onToSet: () => void
  /** К экрану упражнения: отдых сворачивается, таймер идёт и виден на кнопке отдыха */
  onClose: () => void
  /** План по подходам выполнен — главная кнопка ведёт дальше, а не в лишний подход */
  planDone: boolean
  next: NextMode | null
  onNext: () => void
}

// Сверх минуты — целыми минутами: «134 с назад» приходится пересчитывать в уме
const agoLabel = (seconds: number) => (seconds > 59 ? `${Math.floor(seconds / 60)} мин назад` : `${seconds} с назад`)

// Отдых между подходами (frontend-tz, 8.3): обратный отсчёт на весь экран, «+30 с», «К подходу»
export const FocusRest = ({
  timer,
  title,
  startedAt,
  nextSet,
  plannedSets,
  round,
  nextText,
  onToSet,
  onClose,
  planDone,
  next,
  onNext,
}: FocusRestProps) => {
  const over = timer.left <= 0
  // Что ждёт после отдыха — второй строкой в главной кнопке
  const hint = round ? `суперсет ${round.letter} · круг ${round.number} из ${round.rounds}` : (nextText ?? undefined)
  // Впереди последний подход (или круг) плана — отдых перед ним провожаем лучами
  const lastAhead = !planDone && (round ? round.number === round.rounds : nextSet === plannedSets)
  // total растёт с каждым «+30 с», поэтому прошедшее считаем от него: видно, сколько отдыхали всего, с добавками
  const rested = Math.max(0, timer.total - timer.left)
  const bumps = useTimeBumps()
  const addRest = () => {
    timer.add(30)
    bumps.bump()
  }
  return (
    <FocusShell
      // Основной цвет текста в полную силу на дорожках слепит — по окончании он приглушён
      lanes={over ? 'color-mix(in oklab, var(--foreground) 40%, transparent)' : 'var(--sb-rest-ink)'}
      title={title}
      startedAt={startedAt}
      // План выполнен — на табло сделанное «3/3», а не несуществующий четвёртый подход
      sets={
        round
          ? { number: round.number, done: round.number - 1, planned: round.rounds, unit: 'круг' }
          : { number: planDone ? nextSet - 1 : nextSet, done: nextSet - 1, planned: plannedSets }
      }
      actions={
        <>
          {planDone ? (
            <Button
              variant={next === 'finish' ? 'success' : 'default'}
              size='xl'
              className='h-24 w-full'
              onClick={next ? onNext : onClose}
            >
              {/* Длинная подпись в две строки: высота h-24 под это и рассчитана */}
              <span className='leading-[1.2] text-balance whitespace-normal'>
                {next ? NEXT_LABEL[next] : 'К упражнению'}
              </span>
              <ArrowRightIcon
                className='size-7'
                strokeWidth={2.5}
              />
            </Button>
          ) : (
            <Button
              variant={over ? 'success' : 'default'}
              size='xl'
              className='h-24 w-full'
              onClick={onToSet}
            >
              <PlayIcon className='size-7' />
              <span className='flex min-w-0 flex-col items-start gap-1'>
                <span>{round ? (over ? 'Начать круг' : 'К кругу') : over ? 'Начать подход' : 'К подходу'}</span>
                {hint && <span className='text-[16px] leading-[1.2] whitespace-normal'>{hint}</span>}
              </span>
            </Button>
          )}
          {/* «+30 с» по содержимому, остальное место отдаём соседней кнопке */}
          <div className='flex gap-3'>
            {/* Дальше только завершение: продлевать отдых незачем, а вернуться может понадобиться —
                добить подход в другом упражнении */}
            {planDone && next === 'finish' ? (
              <Button
                variant='outline'
                className='flex-1'
                onClick={onClose}
              >
                К упражнению
              </Button>
            ) : (
              // Отдых окончен — добавить всё равно можно: таймер снова пойдёт от текущего момента
              <Button
                variant='outline'
                className='shrink-0'
                onClick={addRest}
              >
                <PlusIcon strokeWidth={3} />
                30 с
              </Button>
            )}
            {planDone ? (
              <Button
                variant='outline'
                className='flex-1'
                onClick={onToSet}
              >
                <PlusIcon strokeWidth={3} />
                Ещё подход
              </Button>
            ) : (
              <Button
                variant='outline'
                className='flex-1'
                onClick={onClose}
              >
                К упражнению
              </Button>
            )}
          </div>
        </>
      }
    >
      {/* Заголовок не пропадает по окончании, а высота у него постоянная: «Отдых окончен» длиннее, fit ужимает кегль,
          и без рамки по высоте кольцо съезжало бы вверх */}
      <div className='flex h-[min(72px,16vw)] w-full items-center'>
        <Poster
          as='h2'
          size='4xl'
          tone={over ? 'muted' : 'inherit'}
          fit
          className={cn('w-full text-center', !over && 'text-(--sb-rest-ink)')}
        >
          {over ? 'Отдых окончен' : 'Отдых'}
        </Poster>
      </div>
      <div className='relative flex items-center justify-center'>
        <Ring
          value={timer.fraction}
          transitionMs={250}
          size={300}
          stroke={6}
          bar='var(--sb-rest-ink)'
          track='color-mix(in oklab, var(--foreground) 14%, transparent)'
          className='h-auto w-[min(300px,80vw,36svh)]'
        />
        {over && lastAhead && <RestRays />}
        <div className='absolute inset-0 flex flex-col items-center justify-center'>
          {over ? (
            // Подпись «с назад» висит под словом, не в потоке: иначе её появление сдвигает «Вперёд» вверх
            <div className='relative'>
              <Poster size='4xl'>Вперёд</Poster>
              <Eyebrow className='absolute top-full left-1/2 mt-2 flex -translate-x-1/2 flex-col items-center gap-1 whitespace-nowrap tabular-nums'>
                <span>всего {formatSeconds(rested)}</span>
                {-timer.left > 1 && <span>{agoLabel(-timer.left)}</span>}
              </Eyebrow>
            </div>
          ) : (
            // Подпись под цифрами тоже вне потока, чтобы цифры стояли ровно по центру кольца
            <div className='relative'>
              <TimeBumps
                {...bumps}
                label='+30 с'
                className='text-(--sb-rest-ink)'
              />
              <Poster
                size='hero'
                numeric
                className='text-[min(96px,22vw,12svh)]'
              >
                <Digits>{formatSeconds(timer.left)}</Digits>
              </Poster>
              <Eyebrow className='absolute top-full left-1/2 -translate-x-1/2 whitespace-nowrap tabular-nums'>
                {formatSeconds(rested)} из {formatSeconds(timer.total)}
              </Eyebrow>
            </div>
          )}
        </div>
      </div>
    </FocusShell>
  )
}
