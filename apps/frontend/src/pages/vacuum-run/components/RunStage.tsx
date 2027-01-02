import { pluralize } from '@front-cmdt/utils/pluralize'
import { HandIcon, SkipForwardIcon } from 'lucide-react'

import type { VacuumLevel } from '@sportbot/api/entities/vacuum'
import { cn } from '@/shared/lib/utils'
import { KeyButton } from '@/shared/ui/kit/KeyButton'
import { Screen, StickyFooter } from '@/shared/ui/kit/Screen'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar'
import { Poster, Text } from '@/shared/ui/kit/Typography'
import { POSE_LABEL } from '@/widgets/vacuum/labels'

import { HOLD_HINT, PREPARE_HINT, REST_SECOND_FORMS, SECOND_FORMS } from '../lib/run-texts'
import type { VacuumRunFlow } from '../model/use-vacuum-run-flow'
import { RunRing } from './RunRing'
import { SetBars } from './SetBars'

type RunStageProps = { flow: VacuumRunFlow; level: VacuumLevel; onClose: () => void }

// Подготовка, удержание и отдых: одна раскладка, меняются цвет, цифра и клавиша
export const RunStage = ({ flow, level, onClose }: RunStageProps) => {
  const { phase, holds, elapsed, duration } = flow
  const set = holds.length + 1
  const pose = POSE_LABEL[flow.session.pose]
  const left = Math.ceil(duration - elapsed)

  const view =
    phase === 'hold'
      ? {
          title: 'Держи',
          tone: 'text-sb-blue',
          color: 'var(--sb-blue)',
          // Удержание считает вверх, подготовка и отдых — вниз
          value: Math.floor(elapsed),
          caption: `из ${level.seconds} секунд`,
          fill: elapsed / duration,
          hint: HOLD_HINT,
        }
      : phase === 'rest'
        ? {
            title: 'Отдых',
            tone: 'text-(--sb-rest-ink)',
            color: 'var(--sb-rest-ink)',
            value: left,
            caption: pluralize(left, REST_SECOND_FORMS),
            fill: 1 - elapsed / duration,
            hint: `Расслабь живот и дыши как обычно. Дальше: ${level.seconds} секунд, ${pose}.`,
          }
        : {
            title: 'Вдох — полный выдох',
            tone: 'text-sb-ink',
            color: 'var(--sb-ink)',
            value: left,
            caption: pluralize(left, SECOND_FORMS),
            fill: 1 - elapsed / duration,
            hint: PREPARE_HINT[flow.session.pose],
          }

  return (
    <Screen
      header={
        <>
          <SoftTopBar
            onBack={onClose}
            title={`Уровень ${level.level}`}
            subtitle={
              phase === 'rest' ? `Дальше подход ${set} из ${level.holds}` : `Подход ${set} из ${level.holds} · ${pose}`
            }
            action={
              <SoftButton
                variant='tonal'
                size='sm'
                onClick={flow.finish}
              >
                Закончить
              </SoftButton>
            }
          />
          <SetBars
            total={level.holds}
            done={holds.length}
          />
        </>
      }
      footer={
        <StickyFooter className='block min-h-[106px]'>
          {phase === 'hold' && (
            <KeyButton
              tone='contrast'
              flat
              icon={HandIcon}
              onClick={flow.release}
            >
              Отпустил
            </KeyButton>
          )}
          {phase === 'rest' && (
            <KeyButton
              tone='rest'
              flat
              icon={SkipForwardIcon}
              onClick={flow.skipRest}
            >
              Пропустить отдых
            </KeyButton>
          )}
        </StickyFooter>
      }
      className='items-center justify-center gap-7 px-6 py-0'
    >
      <Poster
        as='h2'
        size='lg'
        className={cn('text-center text-[min(30px,7.7vw)] leading-[1.1]', view.tone)}
        aria-live='polite'
      >
        {view.title}
      </Poster>
      <RunRing
        value={view.value}
        caption={view.caption}
        fill={view.fill}
        color={view.color}
      />
      <Text
        size='lg'
        className='text-sb-ink/70 text-center leading-[1.45]'
      >
        {view.hint}
      </Text>
    </Screen>
  )
}
