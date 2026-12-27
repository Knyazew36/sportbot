import { ArrowRightIcon, PlusIcon } from 'lucide-react'

import { formatSeconds, type useDeadlineTimer } from '@/shared/lib/hooks/use-deadline-timer'
import { cn } from '@/shared/lib/utils'
import { KeyButton } from '@/shared/ui/kit/KeyButton'
import { Ring } from '@/shared/ui/kit/Ring'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { timerFontSize } from '@/shared/ui/kit/timer-size'
import { Digits, Poster, Text } from '@/shared/ui/kit/Typography'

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
  const hint = round ? `суперсет ${round.letter}, круг ${round.number} из ${round.rounds}` : (nextText ?? undefined)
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
            <KeyButton flat
              tone={next === 'finish' ? 'mint' : 'blue'}
              size='xxl'
              icon={ArrowRightIcon}
              onClick={next ? onNext : onClose}
            >
              {next ? NEXT_LABEL[next] : 'К упражнению'}
            </KeyButton>
          ) : (
            <KeyButton flat
              tone={over ? 'mint' : 'blue'}
              size='xxl'
              onClick={onToSet}
            >
              <span className='flex min-w-0 flex-col items-start gap-1'>
                <span>{round ? (over ? 'Начать круг' : 'К кругу') : over ? 'Начать подход' : 'К подходу'}</span>
                {hint && (
                  <Text
                    as='span'
                    size='lg'
                  >
                    {hint}
                  </Text>
                )}
              </span>
            </KeyButton>
          )}
          {/* «+30 с» по содержимому, остальное место отдаём соседней кнопке */}
          <div className='flex gap-2'>
            {/* Дальше только завершение: продлевать отдых незачем, а вернуться может понадобиться —
                добить подход в другом упражнении */}
            {planDone && next === 'finish' ? (
              <SoftButton
                size='lg'
                className='bg-sb-paper flex-1'
                onClick={onClose}
              >
                К упражнению
              </SoftButton>
            ) : (
              // Отдых окончен — добавить всё равно можно: таймер снова пойдёт от текущего момента
              <SoftButton
                size='lg'
                className='bg-sb-paper shrink-0'
                onClick={addRest}
              >
                <PlusIcon aria-hidden />
                30 с
              </SoftButton>
            )}
            {planDone ? (
              <SoftButton
                size='lg'
                className='bg-sb-paper flex-1'
                onClick={onToSet}
              >
                <PlusIcon aria-hidden />
                Ещё подход
              </SoftButton>
            ) : (
              <SoftButton
                size='lg'
                className='bg-sb-paper flex-1'
                onClick={onClose}
              >
                К упражнению
              </SoftButton>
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
          className={cn('w-full text-center normal-case', !over && 'text-(--sb-rest-ink)')}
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
              <Poster
                size='4xl'
                className='normal-case'
              >
                Вперёд
              </Poster>
              <Text
                as='div'
                size='sm'
                tone='muted'
                className='absolute top-full left-1/2 mt-2 flex -translate-x-1/2 flex-col items-center gap-1 whitespace-nowrap tabular-nums'
              >
                <span>всего {formatSeconds(rested)}</span>
                {-timer.left > 1 && <span>{agoLabel(-timer.left)}</span>}
              </Text>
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
                className='whitespace-nowrap'
                // Место — внутренний просвет кольца
                style={timerFontSize(formatSeconds(timer.left), 'min(96px, 22vw, 12svh)', 'min(252px, 67vw, 30svh)')}
              >
                <Digits>{formatSeconds(timer.left)}</Digits>
              </Poster>
              <Text
                size='sm'
                tone='muted'
                className='absolute top-full left-1/2 mt-1 -translate-x-1/2 whitespace-nowrap tabular-nums'
              >
                {formatSeconds(rested)} из {formatSeconds(timer.total)}
              </Text>
            </div>
          )}
        </div>
      </div>
    </FocusShell>
  )
}
