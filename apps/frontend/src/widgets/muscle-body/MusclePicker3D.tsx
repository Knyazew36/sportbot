import { Text } from '@/shared/ui/kit/Typography'

import { BodyStage } from './BodyStage'
import { useMuscleBody } from './use-muscle-body'

type MusclePicker3DProps = {
  /** Выбранные мышцы — коды: залиты синим */
  selected: readonly string[]
  onToggle: (code: string) => void
  label: string
}

// Та же объёмная фигура, что в статистике, но для выбора: тап добавляет и снимает мышцу, выбрать можно несколько
export const MusclePicker3D = ({ selected, onToggle, label }: MusclePicker3DProps) => {
  const levels = Object.fromEntries(selected.map(code => [code, 2]))
  const { hostRef, side, ready, failed, turn } = useMuscleBody(levels, { onToggle })

  if (failed)
    return (
      <Text
        size='sm'
        tone='muted'
      >
        Фигура не загрузилась — выбери группу ниже.
      </Text>
    )

  return (
    <BodyStage
      hostRef={hostRef}
      ready={ready}
      side={side}
      onTurn={turn}
      label={label}
      className='h-[min(420px,52vh)] shrink-0'
    />
  )
}
