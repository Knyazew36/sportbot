import { useWindowDimensions } from 'react-native'

import { useMemo } from 'react'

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
  const key = selected.join()
  // Ссылка на уровни меняется только вместе с выбором
  const levels = useMemo(
    () => Object.fromEntries(selected.map(code => [code, 2])),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key],
  )
  const { scene, picture, side, turn } = useMuscleBody(levels, { onToggle })
  const height = Math.min(420, useWindowDimensions().height * 0.52)

  return (
    <BodyStage
      scene={scene}
      picture={picture}
      side={side}
      onTurn={turn}
      label={label}
      height={height}
    />
  )
}
