import type { CSSProperties, ReactNode } from 'react'

import { cn } from '@/shared/lib/utils'
import { Eyebrow, Poster } from '@/shared/ui/kit/Typography'
import { MessengerTitle } from '@/widgets/miniapp/MessengerTitle'

import { FocusScoreboard, type FocusSets } from './FocusScoreboard'

type FocusShellProps = {
  /** Что происходит: «пауза», «отдых»; в круге суперсета — только пауза, цепочка и так видна */
  status?: string
  /** Акцентом, когда статус требует действия: пауза, отдых закончился */
  alert?: boolean
  /** Название упражнения; в круге суперсета его нет — круг виден списком */
  title?: ReactNode
  /** Под названием: что будет дальше в круге суперсета */
  subtitle?: ReactNode
  /** Над названием: цепочка круга суперсета */
  above?: ReactNode
  /** Фон-дорожки едут: идёт круг суперсета */
  running?: boolean
  /** Цвет дорожек под фазу (разминка, отдых); без него — синие, «работа» */
  lanes?: string
  /** Без sets и startedAt табло нет — разминка: подхода ещё нет, а общее время там лишнее */
  sets?: FocusSets
  /** Начало тренировки — общее время на табло, пока шапка экрана упражнения закрыта */
  startedAt?: string
  children: ReactNode
  /** Крупные кнопки внизу, под большой палец */
  actions: ReactNode
}

// Полный экран на время подхода и отдыха: только время и пара крупных кнопок — после подхода дрожат руки.
// Фон темы, а не чёрная плашка: в тёмной теме плашка светлая и слепила бы весь экран.
// Выше полоски под шапку мессенджера (z-40), ниже шторки ввода (z-50), чтобы «Закончил подход» открывал её поверх
export const FocusShell = ({
  status,
  alert,
  title,
  subtitle,
  above,
  running,
  lanes,
  sets,
  startedAt,
  children,
  actions,
}: FocusShellProps) => (
  <div className='bg-background fixed inset-0 z-[45] mx-auto flex max-w-[440px] flex-col'>
    {/* Плашка с названием только в фокус-режиме: на обычных экранах своя шапка, дубль не нужен */}
    <MessengerTitle />
    <div className={cn('sb-lanes pointer-events-none absolute inset-0 opacity-[0.06]', lanes && 'opacity-[0.1]', running && 'sb-lanes-run opacity-[0.1]')}
      style={lanes ? ({ '--sb-lane': lanes } as CSSProperties) : undefined}
    />
    {/* Название целиком, до двух строк: «Жим гантелей на наклонной…» с многоточием не отличить от соседнего упражнения */}
    <div className='relative flex flex-col gap-3 px-gutter pt-[calc(var(--sb-top-inset,0px)+1rem)]'>
      {above}
      {(status || title || subtitle) && (
      <div>
        {status && (
          <Eyebrow
            as='p'
            tone={alert ? 'primary' : 'muted'}
            className='mb-1'
          >
            {status}
          </Eyebrow>
        )}
        {title && (
          <Poster
            as='h1'
            size='md'
            className='line-clamp-2 text-balance'
          >
            {title}
          </Poster>
        )}
        {subtitle}
      </div>
      )}
      {sets && startedAt && (
        <FocusScoreboard
          sets={sets}
          startedAt={startedAt}
        />
      )}
    </div>
    <div className='relative flex flex-1 flex-col items-center justify-center gap-6 px-gutter'>{children}</div>
    <div className='relative flex flex-col gap-3 px-gutter pb-[max(1.25rem,var(--sb-bottom-inset))]'>
      {actions}
    </div>
  </div>
)
