import { CheckIcon, MinusIcon, XIcon } from 'lucide-react'

import type { VacuumLevel, VacuumSession } from '@sportbot/api/entities/vacuum'
import { HeroCard } from '@/shared/ui/kit/HeroCard'
import { KeyButton } from '@/shared/ui/kit/KeyButton'
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup'
import { Screen, StickyFooter } from '@/shared/ui/kit/Screen'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar'
import { Poster, Text } from '@/shared/ui/kit/Typography'
import { POSE_LABEL } from '@/widgets/vacuum/labels'

import { summaryText } from '../lib/run-texts'
import type { VacuumRunFlow } from '../model/use-vacuum-run-flow'

type RunSummaryProps = { flow: VacuumRunFlow; level: VacuumLevel; history?: VacuumSession[]; onClose: () => void }

export const RunSummary = ({ flow, level, history, onClose }: RunSummaryProps) => {
  const { holds, session, save } = flow
  const total = holds.reduce((sum, seconds) => sum + seconds, 0)
  const title = save.isError
    ? 'Занятие не сохранено'
    : save.isPaused
      ? 'Сохранится, когда будет сеть'
      : save.isPending
        ? 'Сохраняю…'
        : 'Занятие сохранено'

  return (
    <Screen
      header={
        <SoftTopBar
          onBack={onClose}
          backIcon={XIcon}
          title={title}
          subtitle={`Уровень ${level.level} · ${POSE_LABEL[session.pose]}`}
        />
      }
      footer={
        <StickyFooter className='block'>
          <KeyButton
            tone='blue'
            icon={CheckIcon}
            onClick={onClose}
          >
            Готово
          </KeyButton>
        </StickyFooter>
      }
      className='gap-4 py-4'
    >
      <div className='px-gutter'>
        <HeroCard
          tone='plan'
          className='gap-2.5'
        >
          <Text
            size='sm'
            className='opacity-85'
          >
            Удержано всего
          </Text>
          <Poster
            size='3xl'
            numeric
          >
            {total} сек
          </Poster>
          <Text
            size='sm'
            className='leading-[1.45]'
          >
            {summaryText({ ...session, holds }, history)}
          </Text>
        </HeroCard>
      </div>
      <div className='px-gutter flex flex-col gap-2'>
        {save.isError && (
          <SoftButton
            variant='tonal'
            onClick={save.retry}
          >
            Сохранить ещё раз
          </SoftButton>
        )}
        <RowGroup>
          {holds.map((seconds, i) => (
            <Row
              // Подходы только дописываются, порядок не меняется
              key={i}
              title={`Подход ${i + 1}`}
              trail={
                <>
                  {seconds} с
                  {seconds >= level.seconds ? (
                    <CheckIcon
                      className='text-sb-blue size-4'
                      aria-label='по цели'
                    />
                  ) : (
                    <MinusIcon
                      className='size-4'
                      aria-label='короче цели'
                    />
                  )}
                </>
              }
            />
          ))}
        </RowGroup>
      </div>
    </Screen>
  )
}
