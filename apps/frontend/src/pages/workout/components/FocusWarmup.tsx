import { ArrowRightIcon, PlusIcon } from 'lucide-react'

import { formatSeconds, type useDeadlineTimer } from '@/shared/lib/hooks/use-deadline-timer'
import { cn } from '@/shared/lib/utils'
import { KeyButton } from '@/shared/ui/kit/KeyButton'
import { Ring } from '@/shared/ui/kit/Ring'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { timerFontSize } from '@/shared/ui/kit/timer-size'
import { Digits, Poster, Text } from '@/shared/ui/kit/Typography'

import { FocusShell } from './FocusShell'
import { TimeBumps, useTimeBumps } from './TimeBumps'

type FocusWarmupProps = {
  timer: ReturnType<typeof useDeadlineTimer>
  /** К экрану упражнения: разминка сворачивается, отсчёт идёт и виден на кнопке в футере */
  onClose: () => void
}

// Разминка перед первым упражнением: обратный отсчёт на весь экран, как отдых, но коралловый — экраны похожи,
// и цвет сразу говорит, какой из них открыт. Сама не закрывается — по окончании ждёт «К упражнениям».
// Подход отсюда не начинается: сначала экран упражнения
export const FocusWarmup = ({ timer, onClose }: FocusWarmupProps) => {
  const over = timer.status === 'running' && timer.left <= 0
  const bumps = useTimeBumps()
  const addMinute = () => {
    timer.add(60)
    bumps.bump()
  }
  return (
    <FocusShell
      lanes={over ? 'var(--foreground)' : 'var(--sb-warmup-ink)'}
      actions={
        <>
          <KeyButton flat
            tone={over ? 'mint' : 'warmup'}
            size='xxl'
            icon={ArrowRightIcon}
            onClick={onClose}
          >
            К упражнениям
          </KeyButton>
          <SoftButton
            size='lg'
            className='bg-sb-paper w-full'
            disabled={over}
            onClick={addMinute}
          >
            <PlusIcon aria-hidden />1 мин
          </SoftButton>
        </>
      }
    >
      {/* Заголовок по центру над кольцом, как «Отдых»: высота постоянная, кольцо не прыгает */}
      <div className='flex h-[min(72px,16vw)] w-full items-center'>
        <Poster
          as='h2'
          size='4xl'
          tone={over ? 'muted' : 'inherit'}
          fit
          className={cn('w-full text-center normal-case', !over && 'text-(--sb-warmup-ink)')}
        >
          {over ? 'Разминка окончена' : 'Разминка'}
        </Poster>
      </div>
      <div className='relative flex items-center justify-center'>
        <Ring
          value={timer.fraction}
          transitionMs={250}
          size={300}
          stroke={6}
          bar='var(--sb-warmup-ink)'
          track='color-mix(in oklab, var(--foreground) 14%, transparent)'
          className='h-auto w-[min(300px,80vw,36svh)]'
        />
        <div className='absolute inset-0 flex flex-col items-center justify-center'>
          {over ? (
            <Poster
              size='4xl'
              className='normal-case'
            >
              Вперёд
            </Poster>
          ) : (
            // Подпись под цифрами вне потока, чтобы цифры стояли ровно по центру кольца
            <div className='relative'>
              <TimeBumps
                {...bumps}
                label='+1 мин'
                className='text-(--sb-warmup-ink)'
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
                из {formatSeconds(timer.total)}
              </Text>
            </div>
          )}
        </div>
      </div>
    </FocusShell>
  )
}
