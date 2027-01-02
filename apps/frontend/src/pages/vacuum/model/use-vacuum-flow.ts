import { useState } from 'react'

import {
  suggestedLevel,
  suggestedPose,
  vacuumLevel,
  type VacuumPose,
  type VacuumSession,
} from '@sportbot/api/entities/vacuum'

// Поза и уровень выбраны, пока человек не нажал другое: значения из истории. Уровень зависит от позы,
// поэтому смена позы снимает ручной выбор уровня
export const useVacuumFlow = (history: VacuumSession[]) => {
  const [pickedPose, setPickedPose] = useState<VacuumPose>()
  const [pickedLevel, setPickedLevel] = useState<number>()
  const pose = pickedPose ?? suggestedPose(history)
  const suggested = suggestedLevel(history, pose)
  const level = vacuumLevel(pickedLevel ?? suggested)

  return {
    pose,
    level,
    suggested: level.level === suggested,
    pickPose: (next: VacuumPose) => {
      setPickedPose(next)
      setPickedLevel(undefined)
    },
    pickLevel: setPickedLevel,
  }
}
