import { useEffect, useState } from 'react'
import { useReducedMotion } from 'react-native-reanimated'

import { SCENE_MS } from './montage'

/** Номер кадра: идёт по разу и замирает на последнем. Без анимаций в системе — сразу последний */
export const useWelcomeMontage = () => {
  const still = useReducedMotion()
  const [scene, setScene] = useState(still ? SCENE_MS.length : 0)

  useEffect(() => {
    if (scene >= SCENE_MS.length) return
    const timer = setTimeout(() => setScene(scene + 1), SCENE_MS[scene])
    return () => clearTimeout(timer)
  }, [scene])

  return scene
}
