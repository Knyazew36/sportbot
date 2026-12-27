import { CheckIcon, InfoIcon, ListIcon, RefreshCwIcon, SkipBackIcon, SkipForwardIcon } from 'lucide-react'

import { timerEndSignal } from '@/shared/lib/signal'
import { Screen } from '@/shared/ui/kit/Screen'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar'
import { HoldControls } from '@/widgets/catalog/HoldControls'
import { StretchProgress } from '@/widgets/stretch-run/StretchProgress'
import { StretchStepBody } from '@/widgets/stretch-run/StretchStepBody'

import type { CooldownFlow } from '../model/use-cooldown-flow'
import { CooldownAddSheet, CooldownDetailSheet, CooldownListSheet } from './CooldownSheets'

type CooldownStepProps = {
  flow: CooldownFlow
  index: number
  side: 1 | 2
}

// Одна растяжка: фото позы, шаги и таймер удержания. Следующую человек открывает сам
export const CooldownStep = ({ flow, index, side }: CooldownStepProps) => {
  const { cooldown, all } = flow
  const stretch = all[index]
  // Растяжку убрали без замены, номер шага поправится следующим рендером
  if (!stretch) return null
  const inMain = index < cooldown.main.length
  const isLast =
    (index === all.length - 1 || (inMain && index === cooldown.main.length - 1)) && (!stretch.perSide || side === 2)
  const key = `${index}-${stretch.id}-${side}`

  return (
    <div className='flex min-h-svh flex-1 flex-col'>
      <Screen
        key={`screen-${key}`}
        header={
          <>
            <SoftTopBar
              backTo={flow.back}
              onBack={flow.leave}
              title='Заминка'
              subtitle={`${index + 1} из ${all.length}, ещё ~${flow.remainingMinutes} мин`}
              action={
                <SoftButton
                  variant='tonal'
                  size='icon'
                  className='size-12'
                  onClick={() => flow.setListOpen(true)}
                  aria-label='Весь список'
                >
                  <ListIcon aria-hidden />
                </SoftButton>
              }
            />
            <StretchProgress
              ids={all.map(s => s.id)}
              current={index}
              done={flow.done}
              mainCount={cooldown.main.length}
            />
          </>
        }
        className='gap-5 px-gutter pt-4'
      >
        <StretchStepBody
          stretch={stretch}
          side={side}
          eyebrow={inMain ? stretch.muscles : `Если есть время: ${stretch.muscles}`}
          actions={
            <>
              {/* Не подходит сейчас — сервер ставит другую на те же мышцы, в исключения она не попадает */}
              <SoftButton
                variant='tonal'
                className='px-4'
                disabled={flow.swapPending}
                onClick={() => flow.swapStretch(stretch.id)}
              >
                <RefreshCwIcon aria-hidden />
                Другая
              </SoftButton>
              {/* Шторка поверх: таймер удержания под ней продолжает идти */}
              <SoftButton
                variant='tonal'
                className='px-4'
                onClick={() => flow.open(stretch)}
              >
                <InfoIcon aria-hidden />
                Подробнее
              </SoftButton>
              {/* Закончить можно с любой растяжки, не дожидаясь последней */}
              <SoftButton
                variant='tonal'
                className='px-4'
                onClick={flow.finish}
              >
                <CheckIcon aria-hidden />
                Завершить
              </SoftButton>
            </>
          }
        />
      </Screen>

      {/* Ключи соседей разные: одинаковые сломали бы сверку React и старый экран оставался бы рядом с новым */}
      <HoldControls
        key={`hold-${key}`}
        holdSeconds={stretch.holdSeconds}
        // Вторая сторона: поза уже понятна, читать нечего — отсчёт сразу
        autoStart={side === 2}
        back={{ label: 'Назад', icon: SkipBackIcon, onClick: flow.prev, disabled: index === 0 && side === 1 }}
        next={{
          label: stretch.perSide && side === 1 ? 'Левая' : isLast ? 'Готово' : 'Дальше',
          icon: SkipForwardIcon,
          onClick: flow.next,
        }}
        // Без автоперехода: следующую растяжку человек открывает сам, когда прочитал и готов
        onEnd={() => timerEndSignal(cooldown)}
      />
      <CooldownListSheet flow={flow} />
      <CooldownDetailSheet flow={flow} />
      <CooldownAddSheet flow={flow} />
    </div>
  )
}
